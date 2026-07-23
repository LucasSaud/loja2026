import { getCashRepository, CashRepository, CashSessionEntity, CashMovementEntity, CashSessionWithMovements } from '../repositories/cash.repository';
import { RepositoryError, NotFoundError } from '../repositories/base.repository';
import { hashPin, verifyPin, isLockedOut, recordFailedAttempt, clearAttempts, validatePinFormat } from '../pin';
import { getDatabase } from '../database/sqlite';
import { employees } from '../database/schema';
import { eq } from 'drizzle-orm';

export interface OpenSessionData {
  employeeId: string;
  openingBalance: number;
}

export interface CloseSessionData {
  cashInHand: number;
  notes?: string;
}

export interface AddMovementData {
  sessionId: string;
  type: 'Venda' | 'Sangria' | 'Suprimento' | 'Cancelamento';
  paymentMethod?: 'Dinheiro' | 'PIX' | 'Cartão' | 'Fiado';
  amount: number;
  referenceId?: string;
  description: string;
}

export interface SessionReport {
  session: CashSessionWithMovements;
  summary: {
    openingBalance: number;
    expectedBalance: number;
    cashInHand: number | null;
    difference: number | null;
    totalSales: number;
    totalCashSales: number;
    totalPixSales: number;
    totalCardSales: number;
    totalWithdrawals: number;
    totalSupplies: number;
    totalCancellations: number;
  };
}

export class CashService {
  private cashRepo: CashRepository;

  constructor() {
    this.cashRepo = getCashRepository();
  }

  async verifyEmployeePin(employeeId: string, pin: string): Promise<boolean> {
    if (isLockedOut(employeeId)) {
      throw new RepositoryError(
        'Conta bloqueada por 5 minutos devido a tentativas incorretas',
        'PIN_LOCKED_OUT_ERROR'
      );
    }

    if (!validatePinFormat(pin)) {
      throw new RepositoryError('PIN deve ter exatamente 4 dígitos', 'PIN_FORMAT_ERROR');
    }

    const db = getDatabase();
    const result = await db
      .select({ pin: employees.pin })
      .from(employees)
      .where(eq(employees.id, employeeId))
      .limit(1);

    if (!result[0]) {
      throw new NotFoundError('Employee', employeeId);
    }

    const storedPin = result[0].pin;

    // If no PIN set, allow login (backward compatibility)
    if (!storedPin) {
      return true;
    }

    const isValid = await verifyPin(pin, storedPin);
    if (!isValid) {
      recordFailedAttempt(employeeId);
      throw new RepositoryError('PIN incorreto', 'PIN_INVALID_ERROR');
    }

    clearAttempts(employeeId);
    return true;
  }

  async setEmployeePin(employeeId: string, newPin: string): Promise<void> {
    if (!validatePinFormat(newPin)) {
      throw new RepositoryError('PIN deve ter exatamente 4 dígitos', 'PIN_FORMAT_ERROR');
    }

    const db = getDatabase();
    const hashed = await hashPin(newPin);
    await db
      .update(employees)
      .set({ pin: hashed })
      .where(eq(employees.id, employeeId));
  }

  async openSession(data: OpenSessionData): Promise<CashSessionEntity> {
    // Check if employee already has an open session
    const existing = await this.cashRepo.findOpenSessionByEmployee(data.employeeId);
    if (existing) {
      throw new RepositoryError(
        'Você já possui uma sessão de caixa aberta. Feche-a antes de abrir outra.',
        'SESSION_ALREADY_OPEN_ERROR'
      );
    }

    if (data.openingBalance < 0) {
      throw new RepositoryError('Valor de abertura não pode ser negativo', 'INVALID_OPENING_BALANCE_ERROR');
    }

    return this.cashRepo.createSession(data);
  }

  async closeSession(sessionId: string, data: CloseSessionData): Promise<SessionReport> {
    if (data.cashInHand < 0) {
      throw new RepositoryError('Valor contado não pode ser negativo', 'INVALID_CASH_IN_HAND_ERROR');
    }

    await this.cashRepo.closeSession(sessionId, data);
    return this.getSessionReport(sessionId);
  }

  async addMovement(data: AddMovementData): Promise<CashMovementEntity> {
    // Verify session is open
    const session = await this.cashRepo.findSessionById(data.sessionId);
    if (!session) {
      throw new NotFoundError('CashSession', data.sessionId);
    }
    if (session.status !== 'Aberto') {
      throw new RepositoryError('Sessão de caixa já está fechada', 'SESSION_CLOSED_ERROR');
    }

    if (data.amount === 0) {
      throw new RepositoryError('Valor da movimentação não pode ser zero', 'INVALID_AMOUNT_ERROR');
    }

    return this.cashRepo.createMovement(data);
  }

  async getActiveSession(employeeId: string): Promise<CashSessionEntity | null> {
    return this.cashRepo.findOpenSessionByEmployee(employeeId);
  }

  async getSessionReport(sessionId: string): Promise<SessionReport> {
    const session = await this.cashRepo.findSessionById(sessionId);
    if (!session) {
      throw new NotFoundError('CashSession', sessionId);
    }

    return {
      session,
      summary: {
        openingBalance: session.openingBalance,
        expectedBalance: session.expectedBalance,
        cashInHand: session.cashInHand ?? null,
        difference: session.difference ?? null,
        totalSales: session.totalSales,
        totalCashSales: session.totalCashSales,
        totalPixSales: session.totalPixSales,
        totalCardSales: session.totalCardSales,
        totalWithdrawals: session.totalWithdrawals,
        totalSupplies: session.totalSupplies,
        totalCancellations: session.totalCancellations,
      },
    };
  }

  async getAllSessions(limit = 50, offset = 0): Promise<CashSessionEntity[]> {
    return this.cashRepo.findAllSessions({ limit, offset });
  }
}

let cashServiceInstance: CashService | null = null;
export const getCashService = (): CashService => {
  if (!cashServiceInstance) {
    cashServiceInstance = new CashService();
  }
  return cashServiceInstance;
};
