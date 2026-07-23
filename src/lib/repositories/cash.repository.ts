import { RepositoryError, NotFoundError, BaseEntity } from './base.repository';
import { cashSessions, cashMovements, employees } from '../database/schema';
import { getDatabase } from '../database/sqlite';
import { eq, and, desc, sql } from 'drizzle-orm';

export interface CashSessionEntity extends BaseEntity {
  employeeId: string;
  status: 'Aberto' | 'Fechado';
  openingBalance: number;
  closingBalance?: number;
  expectedBalance: number;
  difference?: number;
  cashInHand?: number;
  totalSales: number;
  totalCashSales: number;
  totalPixSales: number;
  totalCardSales: number;
  totalWithdrawals: number;
  totalSupplies: number;
  totalCancellations: number;
  notes?: string;
  openedAt: Date;
  closedAt?: Date;
}

export interface CashMovementEntity extends BaseEntity {
  sessionId: string;
  type: 'Venda' | 'Sangria' | 'Suprimento' | 'Cancelamento';
  paymentMethod?: 'Dinheiro' | 'PIX' | 'Cartão' | 'Fiado';
  amount: number;
  referenceId?: string;
  description: string;
  createdAt: Date;
}

export interface CashSessionWithMovements extends CashSessionEntity {
  movements: CashMovementEntity[];
  employee?: { firstName: string; lastName: string };
}

export class CashRepository {
  protected get db() {
    return getDatabase();
  }

  async findOpenSessionByEmployee(employeeId: string): Promise<CashSessionEntity | null> {
    try {
      const result = await this.db
        .select()
        .from(cashSessions)
        .where(and(
          eq(cashSessions.employeeId, employeeId),
          eq(cashSessions.status, 'Aberto')
        ))
        .limit(1);
      return (result[0] as CashSessionEntity) || null;
    } catch (error) {
      throw new RepositoryError('Failed to find open session', 'FIND_OPEN_SESSION_ERROR', error);
    }
  }

  async findSessionById(id: string): Promise<CashSessionWithMovements | null> {
    try {
      const sessionResult = await this.db
        .select()
        .from(cashSessions)
        .where(eq(cashSessions.id, id))
        .limit(1);

      if (!sessionResult[0]) return null;

      const movements = await this.db
        .select()
        .from(cashMovements)
        .where(eq(cashMovements.sessionId, id))
        .orderBy(desc(cashMovements.createdAt));

      const employeeResult = await this.db
        .select({ firstName: employees.firstName, lastName: employees.lastName })
        .from(employees)
        .where(eq(employees.id, sessionResult[0].employeeId))
        .limit(1);

      return {
        ...sessionResult[0],
        movements: movements as CashMovementEntity[],
        employee: employeeResult[0] || undefined,
      } as CashSessionWithMovements;
    } catch (error) {
      throw new RepositoryError('Failed to find session', 'FIND_SESSION_ERROR', error);
    }
  }

  async createSession(data: {
    employeeId: string;
    openingBalance: number;
  }): Promise<CashSessionEntity> {
    try {
      const now = new Date();
      const result = await this.db.insert(cashSessions).values({
        id: crypto.randomUUID(),
        employeeId: data.employeeId,
        status: 'Aberto',
        openingBalance: data.openingBalance,
        expectedBalance: data.openingBalance,
        totalSales: 0,
        totalCashSales: 0,
        totalPixSales: 0,
        totalCardSales: 0,
        totalWithdrawals: 0,
        totalSupplies: 0,
        totalCancellations: 0,
        openedAt: now,
      }).returning();

      return result[0] as CashSessionEntity;
    } catch (error) {
      throw new RepositoryError('Failed to create session', 'CREATE_SESSION_ERROR', error);
    }
  }

  async closeSession(id: string, data: {
    cashInHand: number;
    notes?: string;
  }): Promise<CashSessionEntity> {
    const db = getDatabase();
    try {
      return await db.transaction(async (tx) => {
        const sessionResult = await tx
          .select()
          .from(cashSessions)
          .where(eq(cashSessions.id, id))
          .limit(1);

        if (!sessionResult[0]) throw new NotFoundError('CashSession', id);
        if (sessionResult[0].status === 'Fechado') {
          throw new RepositoryError('Session already closed', 'SESSION_ALREADY_CLOSED_ERROR');
        }

        const session = sessionResult[0];
        const difference = data.cashInHand - (session.expectedBalance || 0);

        const result = await tx
          .update(cashSessions)
          .set({
            status: 'Fechado',
            closingBalance: data.cashInHand,
            cashInHand: data.cashInHand,
            difference,
            notes: data.notes,
            closedAt: new Date(),
          })
          .where(eq(cashSessions.id, id))
          .returning();

        return result[0] as CashSessionEntity;
      });
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof RepositoryError) throw error;
      throw new RepositoryError('Failed to close session', 'CLOSE_SESSION_ERROR', error);
    }
  }

  async createMovement(data: {
    sessionId: string;
    type: 'Venda' | 'Sangria' | 'Suprimento' | 'Cancelamento';
    paymentMethod?: 'Dinheiro' | 'PIX' | 'Cartão' | 'Fiado';
    amount: number;
    referenceId?: string;
    description: string;
  }): Promise<CashMovementEntity> {
    const db = getDatabase();
    try {
      return await db.transaction(async (tx) => {
        const now = new Date();
        const movementResult = await tx.insert(cashMovements).values({
          id: crypto.randomUUID(),
          sessionId: data.sessionId,
          type: data.type,
          paymentMethod: data.paymentMethod,
          amount: data.amount,
          referenceId: data.referenceId,
          description: data.description,
          createdAt: now,
        }).returning();

        const sessionResult = await tx
          .select()
          .from(cashSessions)
          .where(eq(cashSessions.id, data.sessionId))
          .limit(1);

        if (!sessionResult[0]) throw new NotFoundError('CashSession', data.sessionId);

        const session = sessionResult[0];
        const updates: Record<string, number> = {};

        let expectedDelta = 0;

        if (data.type === 'Venda') {
          updates.totalSales = (session.totalSales || 0) + data.amount;
          expectedDelta = data.amount;

          if (data.paymentMethod === 'Dinheiro') {
            updates.totalCashSales = (session.totalCashSales || 0) + data.amount;
          } else if (data.paymentMethod === 'PIX') {
            updates.totalPixSales = (session.totalPixSales || 0) + data.amount;
          } else if (data.paymentMethod === 'Cartão') {
            updates.totalCardSales = (session.totalCardSales || 0) + data.amount;
          }
        } else if (data.type === 'Sangria') {
          updates.totalWithdrawals = (session.totalWithdrawals || 0) + Math.abs(data.amount);
          expectedDelta = -Math.abs(data.amount);
        } else if (data.type === 'Suprimento') {
          updates.totalSupplies = (session.totalSupplies || 0) + data.amount;
          expectedDelta = data.amount;
        } else if (data.type === 'Cancelamento') {
          updates.totalCancellations = (session.totalCancellations || 0) + Math.abs(data.amount);
          expectedDelta = -Math.abs(data.amount);
        }

        await tx
          .update(cashSessions)
          .set({
            ...updates,
            expectedBalance: (session.expectedBalance || session.openingBalance) + expectedDelta,
          })
          .where(eq(cashSessions.id, data.sessionId));

        return movementResult[0] as CashMovementEntity;
      });
    } catch (error) {
      if (error instanceof NotFoundError) throw error;
      throw new RepositoryError('Failed to create movement', 'CREATE_MOVEMENT_ERROR', error);
    }
  }

  async getSessionMovements(sessionId: string): Promise<CashMovementEntity[]> {
    try {
      const result = await this.db
        .select()
        .from(cashMovements)
        .where(eq(cashMovements.sessionId, sessionId))
        .orderBy(desc(cashMovements.createdAt));
      return result as CashMovementEntity[];
    } catch (error) {
      throw new RepositoryError('Failed to get session movements', 'GET_MOVEMENTS_ERROR', error);
    }
  }

  async findAllSessions(options: { limit?: number; offset?: number } = {}): Promise<CashSessionEntity[]> {
    try {
      let query = this.db
        .select()
        .from(cashSessions)
        .orderBy(desc(cashSessions.openedAt)) as any;

      if (options.limit) query = query.limit(options.limit);
      if (options.offset) query = query.offset(options.offset);

      return await query as CashSessionEntity[];
    } catch (error) {
      throw new RepositoryError('Failed to find sessions', 'FIND_SESSIONS_ERROR', error);
    }
  }

  async getOpenSessionCount(): Promise<number> {
    try {
      const result = await this.db
        .select({ count: sql<number>`COUNT(*)` })
        .from(cashSessions)
        .where(eq(cashSessions.status, 'Aberto'));
      return Number(result[0]?.count || 0);
    } catch (error) {
      throw new RepositoryError('Failed to count open sessions', 'COUNT_SESSIONS_ERROR', error);
    }
  }
}

let cashRepositoryInstance: CashRepository | null = null;
export const getCashRepository = (): CashRepository => {
  if (!cashRepositoryInstance) {
    cashRepositoryInstance = new CashRepository();
  }
  return cashRepositoryInstance;
};
