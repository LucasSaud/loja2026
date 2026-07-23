# PDV + Controle de Caixa — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement complete cash register control with PIN login, cash sessions, movements, and reconciliation for the PDV system.

**Architecture:** Add two new tables (`cash_sessions`, `cash_movements`), a `pin` column to `employees`, a new repository/service layer, API routes, and UI components. Modify the PDV page to enforce session-based workflow. Integrate cash flow recording for both PDV and online sales.

**Tech Stack:** Next.js App Router, Drizzle ORM (SQLite), better-sqlite3, Zod, shadcn/ui, bcryptjs

## Global Constraints

- TypeScript strict mode (already configured)
- Path alias `@/` maps to `src/`
- UI text in Portuguese
- Currency: BRL (`toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })`)
- Icons: `lucide-react`
- Styling: Tailwind CSS + `cn()` utility
- No test framework currently configured (skip TDD steps, verify via `npm run typecheck`)

---

## File Structure

### New Files
| File | Responsibility |
|------|---------------|
| `src/lib/types.ts` | Add `CashSession`, `CashMovement` types (modify existing) |
| `src/lib/database/schema.ts` | Add `cash_sessions`, `cash_movements` tables, `pin` column (modify existing) |
| `src/lib/repositories/cash.repository.ts` | Repository for cash sessions and movements |
| `src/lib/services/cash.service.ts` | Business logic for cash register operations |
| `src/lib/pin.ts` | PIN hash/verify utilities (bcryptjs) |
| `src/app/api/cash/sessions/route.ts` | API: list/create sessions |
| `src/app/api/cash/sessions/[id]/route.ts` | API: get/close session |
| `src/app/api/cash/movements/route.ts` | API: create movement (sangria/suprimento) |
| `src/app/api/cash/verify-pin/route.ts` | API: verify employee PIN |
| `src/app/pdv/components/pin-login-dialog.tsx` | Login dialog with PIN |
| `src/app/pdv/components/cash-opening-dialog.tsx` | Cash opening dialog |
| `src/app/pdv/components/cash-closing-dialog.tsx` | Cash closing/reconciliation dialog |
| `src/app/pdv/components/cash-movement-dialog.tsx` | Sangria/Suprimento dialog |
| `src/app/pdv/components/cash-session-bar.tsx` | Session status bar in PDV |
| `src/app/caixa/page.tsx` | Cash register reports page |
| `src/app/caixa/components/session-list.tsx` | List of cash sessions |
| `src/app/caixa/components/session-detail.tsx` | Detail view of a session |

### Modified Files
| File | Change |
|------|--------|
| `src/lib/database/schema.ts` | Add tables + pin column |
| `src/lib/types.ts` | Add CashSession, CashMovement types |
| `src/lib/database/index.ts` | Export new repository |
| `src/app/pdv/page.tsx` | Integrate session enforcement |
| `src/app/api/sales/route.ts` | Create cash_movement on sale |
| `src/components/layout/sidebar.tsx` | Add "Caixa" menu item |
| `scripts/init-database.js` | Add new tables to schema SQL + demo PINs |

---

### Task 1: Database Schema — Add Tables and PIN Column

**Files:**
- Modify: `src/lib/database/schema.ts`
- Modify: `scripts/init-database.js`

**Interfaces:**
- Produces: `cashSessions`, `cashMovements` tables; `pin` column on `employees`

- [ ] **Step 1: Add cash_sessions and cash_movements tables to schema.ts**

Add after the `cashFlow` table definition in `src/lib/database/schema.ts`:

```typescript
// Cash sessions table (abertura/fechamento de caixa)
export const cashSessions = sqliteTable('cash_sessions', {
  id: text('id').primaryKey(),
  employeeId: text('employee_id').references(() => employees.id).notNull(),
  status: text('status').notNull().$type<'Aberto' | 'Fechado'>().default('Aberto'),
  openingBalance: real('opening_balance').notNull(),
  closingBalance: real('closing_balance'),
  expectedBalance: real('expected_balance').default(0),
  difference: real('difference'),
  cashInHand: real('cash_in_hand'),
  totalSales: real('total_sales').default(0),
  totalCashSales: real('total_cash_sales').default(0),
  totalPixSales: real('total_pix_sales').default(0),
  totalCardSales: real('total_card_sales').default(0),
  totalWithdrawals: real('total_withdrawals').default(0),
  totalSupplies: real('total_supplies').default(0),
  totalCancellations: real('total_cancellations').default(0),
  notes: text('notes'),
  openedAt: integer('opened_at', { mode: 'timestamp' }).notNull(),
  closedAt: integer('closed_at', { mode: 'timestamp' }),
}, (table) => ({
  employeeIdx: index('idx_cash_sessions_employee').on(table.employeeId),
  statusIdx: index('idx_cash_sessions_status').on(table.status),
  openedAtIdx: index('idx_cash_sessions_opened_at').on(table.openedAt),
}));

// Cash movements table (movimentações dentro da sessão)
export const cashMovements = sqliteTable('cash_movements', {
  id: text('id').primaryKey(),
  sessionId: text('session_id').references(() => cashSessions.id).notNull(),
  type: text('type').notNull().$type<'Venda' | 'Sangria' | 'Suprimento' | 'Cancelamento'>(),
  paymentMethod: text('payment_method').$type<'Dinheiro' | 'PIX' | 'Cartão' | 'Fiado'>(),
  amount: real('amount').notNull(),
  referenceId: text('reference_id'),
  description: text('description').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
}, (table) => ({
  sessionIdx: index('idx_cash_movements_session').on(table.sessionId),
  typeIdx: index('idx_cash_movements_type').on(table.type),
  dateIdx: index('idx_cash_movements_date').on(table.createdAt),
}));
```

- [ ] **Step 2: Add pin column to employees table in schema.ts**

In the `employees` table definition, add after the `cpf` column:

```typescript
pin: text('pin'),
```

- [ ] **Step 3: Update init-database.js schema SQL**

Add to the `schemaSQL` string in `scripts/init-database.js` (before the indexes section):

```sql
CREATE TABLE IF NOT EXISTS cash_sessions (
  id TEXT PRIMARY KEY,
  employee_id TEXT NOT NULL REFERENCES employees(id),
  status TEXT NOT NULL DEFAULT 'Aberto',
  opening_balance REAL NOT NULL,
  closing_balance REAL,
  expected_balance REAL DEFAULT 0,
  difference REAL,
  cash_in_hand REAL,
  total_sales REAL DEFAULT 0,
  total_cash_sales REAL DEFAULT 0,
  total_pix_sales REAL DEFAULT 0,
  total_card_sales REAL DEFAULT 0,
  total_withdrawals REAL DEFAULT 0,
  total_supplies REAL DEFAULT 0,
  total_cancellations REAL DEFAULT 0,
  notes TEXT,
  opened_at INTEGER NOT NULL,
  closed_at INTEGER
);

CREATE TABLE IF NOT EXISTS cash_movements (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES cash_sessions(id),
  type TEXT NOT NULL,
  payment_method TEXT,
  amount REAL NOT NULL,
  reference_id TEXT,
  description TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
```

Also add the `pin` column migration after the existing ALTER TABLE statements:

```javascript
// Add pin column to employees
const hasPin = tableInfo.some(col => col.name === 'pin');
if (!hasPin) {
  db.exec('ALTER TABLE employees ADD COLUMN pin TEXT');
  console.log('✅ Coluna pin adicionada');
}
```

Add indexes for the new tables:

```sql
CREATE INDEX IF NOT EXISTS idx_cash_sessions_employee ON cash_sessions(employee_id);
CREATE INDEX IF NOT EXISTS idx_cash_sessions_status ON cash_sessions(status);
CREATE INDEX IF NOT EXISTS idx_cash_sessions_opened_at ON cash_sessions(opened_at);
CREATE INDEX IF NOT EXISTS idx_cash_movements_session ON cash_movements(session_id);
CREATE INDEX IF NOT EXISTS idx_cash_movements_type ON cash_movements(type);
CREATE INDEX IF NOT EXISTS idx_cash_movements_date ON cash_movements(created_at);
```

- [ ] **Step 4: Run typecheck**

Run: `npm run typecheck`
Expected: PASS (or only pre-existing errors)

- [ ] **Step 5: Commit**

```bash
git add src/lib/database/schema.ts scripts/init-database.js
git commit -m "feat(db): add cash_sessions, cash_movements tables and employee pin column"
```

---

### Task 2: Types and PIN Utility

**Files:**
- Modify: `src/lib/types.ts`
- Create: `src/lib/pin.ts`

**Interfaces:**
- Produces: `CashSession`, `CashMovement` types; `hashPin()`, `verifyPin()` functions

- [ ] **Step 1: Add CashSession and CashMovement types to types.ts**

Add to `src/lib/types.ts` after the `StoreConfig` type:

```typescript
// Cash Session - Sessão de caixa
export type CashSession = {
  id: string;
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
};

// Cash Movement - Movimentação de caixa
export type CashMovement = {
  id: string;
  sessionId: string;
  type: 'Venda' | 'Sangria' | 'Suprimento' | 'Cancelamento';
  paymentMethod?: 'Dinheiro' | 'PIX' | 'Cartão' | 'Fiado';
  amount: number;
  referenceId?: string;
  description: string;
  createdAt: Date;
};
```

- [ ] **Step 2: Create PIN utility**

Create `src/lib/pin.ts`:

```typescript
import bcryptjs from 'bcryptjs';

const SALT_ROUNDS = 12;
const MAX_ATTEMPTS = 3;
const LOCKOUT_MINUTES = 5;

// In-memory lockout tracking (resets on server restart)
const lockouts = new Map<string, { count: number; until: number }>();

export async function hashPin(pin: string): Promise<string> {
  return bcryptjs.hash(pin, SALT_ROUNDS);
}

export async function verifyPin(pin: string, hash: string): Promise<boolean> {
  return bcryptjs.compare(pin, hash);
}

export function isLockedOut(employeeId: string): boolean {
  const lock = lockouts.get(employeeId);
  if (!lock) return false;
  if (Date.now() > lock.until) {
    lockouts.delete(employeeId);
    return false;
  }
  return true;
}

export function recordFailedAttempt(employeeId: string): void {
  const lock = lockouts.get(employeeId);
  if (!lock) {
    lockouts.set(employeeId, { count: 1, until: 0 });
    return;
  }
  lock.count++;
  if (lock.count >= MAX_ATTEMPTS) {
    lock.until = Date.now() + LOCKOUT_MINUTES * 60 * 1000;
  }
}

export function clearAttempts(employeeId: string): void {
  lockouts.delete(employeeId);
}

export function validatePinFormat(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}
```

- [ ] **Step 3: Install bcryptjs**

Run: `npm install bcryptjs && npm install -D @types/bcryptjs`

- [ ] **Step 4: Run typecheck**

Run: `npm run typecheck`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/types.ts src/lib/pin.ts package.json package-lock.json
git commit -m "feat: add cash session/movement types and PIN utility with bcrypt"
```

---

### Task 3: Cash Repository

**Files:**
- Create: `src/lib/repositories/cash.repository.ts`
- Modify: `src/lib/database/index.ts`

**Interfaces:**
- Consumes: `cashSessions`, `cashMovements` from schema
- Produces: `CashRepository` class with `findOpenSessionByEmployee`, `createSession`, `closeSession`, `createMovement`, `getSessionMovements`, `findSessionById`, `findAllSessions`

- [ ] **Step 1: Create cash.repository.ts**

Create `src/lib/repositories/cash.repository.ts`:

```typescript
import { BaseSQLiteRepository } from './sqlite.repository';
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
        // Get current session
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
        // Create movement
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

        // Update session totals
        const sessionResult = await tx
          .select()
          .from(cashSessions)
          .where(eq(cashSessions.id, data.sessionId))
          .limit(1);

        if (!sessionResult[0]) throw new NotFoundError('CashSession', data.sessionId);

        const session = sessionResult[0];
        const updates: Record<string, number> = {};

        // Update expected balance based on movement type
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
```

- [ ] **Step 2: Update database/index.ts exports**

Add to `src/lib/database/index.ts`:

```typescript
export { CashRepository, getCashRepository } from '../repositories/cash.repository';
export type { CashSessionEntity, CashMovementEntity, CashSessionWithMovements } from '../repositories/cash.repository';
```

- [ ] **Step 3: Run typecheck**

Run: `npm run typecheck`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/lib/repositories/cash.repository.ts src/lib/database/index.ts
git commit -m "feat(repo): add CashRepository for sessions and movements"
```

---

### Task 4: Cash Service

**Files:**
- Create: `src/lib/services/cash.service.ts`

**Interfaces:**
- Consumes: `CashRepository`, `hashPin`, `verifyPin`, `isLockedOut`, `recordFailedAttempt`, `clearAttempts`
- Produces: `CashService` with `openSession`, `closeSession`, `addMovement`, `getActiveSession`, `verifyEmployeePin`, `getSessionReport`

- [ ] **Step 1: Create cash.service.ts**

Create `src/lib/services/cash.service.ts`:

```typescript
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
```

- [ ] **Step 2: Run typecheck**

Run: `npm run typecheck`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add src/lib/services/cash.service.ts
git commit -m "feat(service): add CashService with PIN validation and session management"
```

---

### Task 5: API Routes — PIN, Sessions, Movements

**Files:**
- Create: `src/app/api/cash/verify-pin/route.ts`
- Create: `src/app/api/cash/sessions/route.ts`
- Create: `src/app/api/cash/sessions/[id]/route.ts`
- Create: `src/app/api/cash/movements/route.ts`

**Interfaces:**
- Consumes: `CashService`
- Produces: API endpoints for PIN verification, session CRUD, movement creation

- [ ] **Step 1: Create verify-pin API route**

Create `src/app/api/cash/verify-pin/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getCashService } from '@/lib/services/cash.service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { employeeId, pin } = body;

    if (!employeeId || !pin) {
      return NextResponse.json(
        { error: 'employeeId e pin são obrigatórios' },
        { status: 400 }
      );
    }

    const cashService = getCashService();
    await cashService.verifyEmployeePin(employeeId, pin);

    return NextResponse.json({ success: true, message: 'PIN válido' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Erro ao verificar PIN';
    const isLockout = message.includes('bloqueada');
    const isInvalid = message.includes('incorreto');

    return NextResponse.json(
      { error: message },
      { status: isLockout ? 423 : isInvalid ? 401 : 500 }
    );
  }
}
```

- [ ] **Step 2: Create sessions API route**

Create `src/app/api/cash/sessions/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getCashService } from '@/lib/services/cash.service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const cashService = getCashService();
    const sessions = await cashService.getAllSessions(limit, offset);

    return NextResponse.json({ success: true, data: sessions });
  } catch (error) {
    console.error('Erro ao listar sessões:', error);
    return NextResponse.json(
      { error: 'Erro interno ao buscar sessões' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { employeeId, openingBalance } = body;

    if (!employeeId || openingBalance === undefined) {
      return NextResponse.json(
        { error: 'employeeId e openingBalance são obrigatórios' },
        { status: 400 }
      );
    }

    const cashService = getCashService();
    const session = await cashService.openSession({ employeeId, openingBalance });

    return NextResponse.json({ success: true, data: session }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Erro ao abrir sessão';
    const isConflict = message.includes('já possui') || message.includes('já está fechada');

    return NextResponse.json(
      { error: message },
      { status: isConflict ? 409 : 500 }
    );
  }
}
```

- [ ] **Step 3: Create session detail/close API route**

Create `src/app/api/cash/sessions/[id]/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getCashService } from '@/lib/services/cash.service';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cashService = getCashService();
    const report = await cashService.getSessionReport(params.id);

    return NextResponse.json({ success: true, data: report });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Erro ao buscar sessão';
    return NextResponse.json(
      { error: message },
      { status: message.includes('not found') ? 404 : 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { action, cashInHand, notes } = body;

    if (action !== 'close') {
      return NextResponse.json(
        { error: 'Ação inválida. Use action: "close"' },
        { status: 400 }
      );
    }

    if (cashInHand === undefined) {
      return NextResponse.json(
        { error: 'cashInHand é obrigatório para fechar a sessão' },
        { status: 400 }
      );
    }

    const cashService = getCashService();
    const report = await cashService.closeSession(params.id, { cashInHand, notes });

    return NextResponse.json({ success: true, data: report });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Erro ao fechar sessão';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
```

- [ ] **Step 4: Create movements API route**

Create `src/app/api/cash/movements/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getCashService } from '@/lib/services/cash.service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, type, paymentMethod, amount, referenceId, description } = body;

    if (!sessionId || !type || !amount || !description) {
      return NextResponse.json(
        { error: 'sessionId, type, amount e description são obrigatórios' },
        { status: 400 }
      );
    }

    const cashService = getCashService();
    const movement = await cashService.addMovement({
      sessionId,
      type,
      paymentMethod,
      amount,
      referenceId,
      description,
    });

    return NextResponse.json({ success: true, data: movement }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Erro ao criar movimentação';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
```

- [ ] **Step 5: Run typecheck**

Run: `npm run typecheck`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/app/api/cash/
git commit -m "feat(api): add cash register API routes (PIN, sessions, movements)"
```

---

### Task 6: UI Components — PIN Login, Opening, Closing

**Files:**
- Create: `src/app/pdv/components/pin-login-dialog.tsx`
- Create: `src/app/pdv/components/cash-opening-dialog.tsx`
- Create: `src/app/pdv/components/cash-closing-dialog.tsx`
- Create: `src/app/pdv/components/cash-movement-dialog.tsx`
- Create: `src/app/pdv/components/cash-session-bar.tsx`

**Interfaces:**
- Consumes: API routes from Task 5
- Produces: Reusable UI components for PDV cash register flow

- [ ] **Step 1: Create PinLoginDialog**

Create `src/app/pdv/components/pin-login-dialog.tsx`:

```tsx
'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import type { Employee } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Lock, Loader2 } from 'lucide-react';

type PinLoginDialogProps = {
  isOpen: boolean;
  employees: Employee[];
  onLogin: (employee: Employee) => void;
  onCancel: () => void;
};

const ALLOWED_POSITIONS = ['Vendedor', 'Caixa', 'Gerente', 'Administrador'];

export function PinLoginDialog({ isOpen, employees, onLogin, onCancel }: PinLoginDialogProps) {
  const { toast } = useToast();
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!selectedEmployeeId) {
      toast({ variant: 'destructive', title: 'Selecione um funcionário' });
      return;
    }
    if (!pin || pin.length !== 4) {
      setError('PIN deve ter 4 dígitos');
      return;
    }

    const employee = employees.find(e => e.id === selectedEmployeeId);
    if (!employee) {
      toast({ variant: 'destructive', title: 'Funcionário não encontrado' });
      return;
    }
    if (!ALLOWED_POSITIONS.includes(employee.role)) {
      toast({ variant: 'destructive', title: 'Acesso Negado', description: `Cargo "${employee.role}" sem permissão` });
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/cash/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: selectedEmployeeId, pin }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'PIN incorreto');
        setPin('');
        return;
      }

      onLogin(employee);
    } catch {
      setError('Erro de conexão');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleLogin();
    if (e.key === 'Escape') onCancel();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-md" onInteractOutside={(e) => e.preventDefault()} onKeyDown={handleKeyDown}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Login do Operador
          </DialogTitle>
          <DialogDescription>
            Selecione seu nome e digite seu PIN para acessar o PDV.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label>Funcionário</Label>
            <Select onValueChange={(v) => { setSelectedEmployeeId(v); setError(''); setPin(''); }}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent>
                {employees.map(e => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.firstName} {e.lastName} ({e.role})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>PIN (4 dígitos)</Label>
            <Input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => { setPin(e.target.value.replace(/\D/g, '')); setError(''); }}
              placeholder="••••"
              className="text-center text-2xl tracking-[0.5em] h-12"
              autoFocus
              disabled={!selectedEmployeeId}
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>Cancelar</Button>
          <Button onClick={handleLogin} disabled={!selectedEmployeeId || pin.length !== 4 || isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Lock className="mr-2 h-4 w-4" />}
            Entrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 2: Create CashOpeningDialog**

Create `src/app/pdv/components/cash-opening-dialog.tsx`:

```tsx
'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import type { Employee } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { DollarSign, Loader2 } from 'lucide-react';

type CashOpeningDialogProps = {
  isOpen: boolean;
  employee: Employee;
  onConfirm: (openingBalance: number) => void;
  onCancel: () => void;
};

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function CashOpeningDialog({ isOpen, employee, onConfirm, onCancel }: CashOpeningDialogProps) {
  const { toast } = useToast();
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) setAmount('');
  }, [isOpen]);

  const amountNumber = parseFloat(amount.replace(',', '.')) || 0;

  const handleConfirm = async () => {
    if (amountNumber < 0) {
      toast({ variant: 'destructive', title: 'Valor inválido', description: 'O valor não pode ser negativo.' });
      return;
    }
    setIsLoading(true);
    try {
      onConfirm(amountNumber);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Abertura de Caixa
          </DialogTitle>
          <DialogDescription>
            Informe o valor em dinheiro que está no caixa agora.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
            <p className="text-sm text-blue-700">Operador</p>
            <p className="font-bold text-blue-900">{employee.firstName} {employee.lastName}</p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="opening-amount">Valor em Dinheiro no Caixa</Label>
            <Input
              id="opening-amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Ex: 200,00"
              className="text-center text-2xl h-12"
              autoFocus
            />
          </div>
          <p className="text-xs text-center text-muted-foreground">
            Este valor será registrado como saldo inicial da sessão.
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>Cancelar</Button>
          <Button onClick={handleConfirm} disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <DollarSign className="mr-2 h-4 w-4" />}
            Abrir Caixa ({formatCurrency(amountNumber)})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 3: Create CashClosingDialog**

Create `src/app/pdv/components/cash-closing-dialog.tsx`:

```tsx
'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Calculator, Loader2, AlertTriangle } from 'lucide-react';

type CashClosingDialogProps = {
  isOpen: boolean;
  session: {
    id: string;
    openingBalance: number;
    expectedBalance: number;
    totalSales: number;
    totalCashSales: number;
    totalPixSales: number;
    totalCardSales: number;
    totalWithdrawals: number;
    totalSupplies: number;
    totalCancellations: number;
  };
  onConfirm: (cashInHand: number, notes?: string) => void;
  onCancel: () => void;
};

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function CashClosingDialog({ isOpen, session, onConfirm, onCancel }: CashClosingDialogProps) {
  const { toast } = useToast();
  const [cashInHand, setCashInHand] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCashInHand('');
      setNotes('');
    }
  }, [isOpen]);

  const cashInHandNumber = parseFloat(cashInHand.replace(',', '.')) || 0;
  const difference = cashInHandNumber - session.expectedBalance;
  const hasDifference = cashInHand && Math.abs(difference) > 0.01;

  const handleConfirm = () => {
    if (!cashInHand) {
      toast({ variant: 'destructive', title: 'Valor obrigatório', description: 'Informe o valor contado no caixa.' });
      return;
    }
    setIsLoading(true);
    try {
      onConfirm(cashInHandNumber, notes || undefined);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-lg" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Fechamento de Caixa
          </DialogTitle>
          <DialogDescription>
            Confira os valores e informe o dinheiro contado fisicamente.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {/* Summary */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-slate-50 rounded p-2">
              <p className="text-muted-foreground">Abertura</p>
              <p className="font-bold">{formatCurrency(session.openingBalance)}</p>
            </div>
            <div className="bg-slate-50 rounded p-2">
              <p className="text-muted-foreground">Vendas (Dinheiro)</p>
              <p className="font-bold text-green-600">+ {formatCurrency(session.totalCashSales)}</p>
            </div>
            <div className="bg-slate-50 rounded p-2">
              <p className="text-muted-foreground">Vendas (PIX)</p>
              <p className="font-bold text-blue-600">+ {formatCurrency(session.totalPixSales)}</p>
            </div>
            <div className="bg-slate-50 rounded p-2">
              <p className="text-muted-foreground">Vendas (Cartão)</p>
              <p className="font-bold text-purple-600">+ {formatCurrency(session.totalCardSales)}</p>
            </div>
            <div className="bg-slate-50 rounded p-2">
              <p className="text-muted-foreground">Sangrias</p>
              <p className="font-bold text-red-600">- {formatCurrency(session.totalWithdrawals)}</p>
            </div>
            <div className="bg-slate-50 rounded p-2">
              <p className="text-muted-foreground">Suprimentos</p>
              <p className="font-bold text-green-600">+ {formatCurrency(session.totalSupplies)}</p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
            <p className="text-sm text-blue-700">Valor Esperado</p>
            <p className="text-2xl font-bold text-blue-900">{formatCurrency(session.expectedBalance)}</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="cash-in-hand">Valor Contado no Caixa (Dinheiro)</Label>
            <Input
              id="cash-in-hand"
              value={cashInHand}
              onChange={(e) => setCashInHand(e.target.value)}
              placeholder="Ex: 475,00"
              className="text-center text-2xl h-12"
              autoFocus
            />
          </div>

          {hasDifference && (
            <div className={`flex items-center gap-2 p-3 rounded-lg ${difference > 0 ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
              <AlertTriangle className={`h-5 w-5 ${difference > 0 ? 'text-green-600' : 'text-red-600'}`} />
              <div>
                <p className={`font-bold ${difference > 0 ? 'text-green-700' : 'text-red-700'}`}>
                  Diferença: {difference > 0 ? '+' : ''}{formatCurrency(difference)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {difference > 0 ? 'Sobra no caixa' : 'Falta no caixa'}
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="notes">Observações (opcional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: troco faltando, moeda errada..."
              rows={2}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>Cancelar</Button>
          <Button onClick={handleConfirm} disabled={!cashInHand || isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Calculator className="mr-2 h-4 w-4" />}
            Fechar Caixa
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 4: Create CashMovementDialog**

Create `src/app/pdv/components/cash-movement-dialog.tsx`:

```tsx
'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { ArrowDownUp, Loader2 } from 'lucide-react';

type CashMovementDialogProps = {
  isOpen: boolean;
  type: 'Sangria' | 'Suprimento';
  onConfirm: (amount: number, description: string) => void;
  onCancel: () => void;
};

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function CashMovementDialog({ isOpen, type, onConfirm, onCancel }: CashMovementDialogProps) {
  const { toast } = useToast();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const amountNumber = parseFloat(amount.replace(',', '.')) || 0;
  const isSangria = type === 'Sangria';

  const handleConfirm = () => {
    if (amountNumber <= 0) {
      toast({ variant: 'destructive', title: 'Valor inválido', description: 'O valor deve ser maior que zero.' });
      return;
    }
    if (!description.trim()) {
      toast({ variant: 'destructive', title: 'Descrição obrigatória', description: 'Informe o motivo.' });
      return;
    }
    setIsLoading(true);
    try {
      onConfirm(isSangria ? -amountNumber : amountNumber, description);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowDownUp className="h-5 w-5" />
            {type}
          </DialogTitle>
          <DialogDescription>
            {isSangria ? 'Registre uma retirada de dinheiro do caixa.' : 'Registre uma entrada de dinheiro no caixa.'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label>Valor</Label>
            <Input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Ex: 50,00"
              className="text-center text-2xl h-12"
              autoFocus
            />
          </div>
          <div className="grid gap-2">
            <Label>Motivo / Descrição</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Pagamento de frete, troco para cliente..."
              rows={2}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>Cancelar</Button>
          <Button onClick={handleConfirm} disabled={!amount || !description.trim() || isLoading}
            variant={isSangria ? 'destructive' : 'default'}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ArrowDownUp className="mr-2 h-4 w-4" />}
            Confirmar {type} ({formatCurrency(Math.abs(amountNumber))})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 5: Create CashSessionBar**

Create `src/app/pdv/components/cash-session-bar.tsx`:

```tsx
'use client';

import { Button } from '@/components/ui/button';
import { ArrowDownUp, Calculator, Clock } from 'lucide-react';
import type { CashSession } from '@/lib/types';

type CashSessionBarProps = {
  session: CashSession;
  employeeName: string;
  onSangria: () => void;
  onSuprimento: () => void;
  onClose: () => void;
};

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const formatTime = (date: Date) =>
  new Date(date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

export function CashSessionBar({ session, employeeName, onSangria, onSuprimento, onClose }: CashSessionBarProps) {
  return (
    <div className="flex items-center justify-between bg-green-600 text-white px-4 py-2 text-sm">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1">
          <div className="h-2 w-2 rounded-full bg-green-300 animate-pulse" />
          <span className="font-bold">Caixa Aberto</span>
        </div>
        <span>Operador: {employeeName}</span>
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          Desde {formatTime(session.openedAt)}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="mr-2">Saldo esperado: {formatCurrency(session.expectedBalance)}</span>
        <Button size="sm" variant="outline" className="text-white border-white/30 hover:bg-green-700" onClick={onSangria}>
          <ArrowDownUp className="mr-1 h-3 w-3" />
          Sangria
        </Button>
        <Button size="sm" variant="outline" className="text-white border-white/30 hover:bg-green-700" onClick={onSuprimento}>
          <ArrowDownUp className="mr-1 h-3 w-3" />
          Suprimento
        </Button>
        <Button size="sm" variant="outline" className="text-white border-red-300 hover:bg-red-600" onClick={onClose}>
          <Calculator className="mr-1 h-3 w-3" />
          Fechar Caixa
        </Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Run typecheck**

Run: `npm run typecheck`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add src/app/pdv/components/pin-login-dialog.tsx src/app/pdv/components/cash-opening-dialog.tsx src/app/pdv/components/cash-closing-dialog.tsx src/app/pdv/components/cash-movement-dialog.tsx src/app/pdv/components/cash-session-bar.tsx
git commit -m "feat(ui): add PIN login, cash opening/closing, movement, and session bar components"
```

---

### Task 7: Integrate Session Enforcement into PDV Page

**Files:**
- Modify: `src/app/pdv/page.tsx`

**Interfaces:**
- Consumes: All components from Task 6
- Produces: PDV page with enforced cash session workflow

- [ ] **Step 1: Rewrite PDV page with session enforcement**

Replace the entire content of `src/app/pdv/page.tsx` with the following (preserving existing functionality but adding session enforcement):

The key changes:
1. Replace `EmployeeLoginDialog` with `PinLoginDialog`
2. After login, show `CashOpeningDialog` if no open session
3. Add `CashSessionBar` at the top when session is open
4. Add `CashClosingDialog`, `CashMovementDialog` for session management
5. When creating a sale, also create a cash movement via API
6. Enforce: no sales without open session

The full implementation is too large for a single step, so here are the specific changes:

**A) Add imports at the top of `src/app/pdv/page.tsx`:**

```typescript
import { PinLoginDialog } from './components/pin-login-dialog';
import { CashOpeningDialog } from './components/cash-opening-dialog';
import { CashClosingDialog } from './components/cash-closing-dialog';
import { CashMovementDialog } from './components/cash-movement-dialog';
import { CashSessionBar } from './components/cash-session-bar';
import type { CashSession } from '@/lib/types';
```

**B) Add state variables inside `PdvPage`:**

```typescript
const [activeSession, setActiveSession] = useState<CashSession | null>(null);
const [isOpeningDialogOpen, setIsOpeningDialogOpen] = useState(false);
const [isClosingDialogOpen, setIsClosingDialogOpen] = useState(false);
const [isMovementDialogOpen, setIsMovementDialogOpen] = useState(false);
const [movementType, setMovementType] = useState<'Sangria' | 'Suprimento'>('Sangria');
const [sessionReport, setSessionReport] = useState<any>(null);
```

**C) Replace `EmployeeLoginDialog` with `PinLoginDialog` in the JSX:**

Replace:
```tsx
if (!authenticatedEmployee) {
  return (
    <EmployeeLoginDialog ... />
  );
}
```

With:
```tsx
if (!authenticatedEmployee) {
  return (
    <PinLoginDialog
      isOpen={true}
      employees={allEmployeesData || []}
      onLogin={handleLogin}
      onCancel={() => router.push('/')}
    />
  );
}
```

**D) Modify `handleLogin` to check for open session:**

```typescript
const handleLogin = async (employee: Employee) => {
  setAuthenticatedEmployee(employee);
  sessionStorage.setItem('authenticatedEmployee', JSON.stringify(employee));

  // Check for existing open session
  try {
    const response = await fetch(`/api/cash/sessions?limit=50`);
    const data = await response.json();
    const existingSession = data.data?.find(
      (s: any) => s.employeeId === employee.id && s.status === 'Aberto'
    );
    if (existingSession) {
      setActiveSession(existingSession);
      setLastAction(`Operador: ${employee.firstName}. Caixa aberto desde ${new Date(existingSession.openedAt).toLocaleTimeString('pt-BR')}.`);
    } else {
      setIsOpeningDialogOpen(true);
      setLastAction(`Operador: ${employee.firstName}. Abrindo caixa...`);
    }
  } catch {
    setIsOpeningDialogOpen(true);
    setLastAction(`Operador: ${employee.firstName}. Abrindo caixa...`);
  }
};
```

**E) Add session creation handler:**

```typescript
const handleOpenSession = async (openingBalance: number) => {
  try {
    const response = await fetch('/api/cash/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employeeId: authenticatedEmployee!.id, openingBalance }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);

    setActiveSession(data.data);
    setIsOpeningDialogOpen(false);
    setLastAction(`Caixa aberto com ${formatCurrency(openingBalance)}.`);
    toast({ title: 'Caixa Aberto', description: `Saldo inicial: ${formatCurrency(openingBalance)}` });
  } catch (error) {
    toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível abrir o caixa.' });
  }
};
```

**F) Add session closing handler:**

```typescript
const handleCloseSession = async (cashInHand: number, notes?: string) => {
  if (!activeSession) return;
  try {
    const response = await fetch(`/api/cash/sessions/${activeSession.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'close', cashInHand, notes }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);

    setSessionReport(data.data);
    setIsClosingDialogOpen(false);
    setActiveSession(null);
    setLastAction('Caixa fechado.');
    toast({ title: 'Caixa Fechado', description: `Diferença: ${formatCurrency(data.data.summary.difference || 0)}` });
  } catch (error) {
    toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível fechar o caixa.' });
  }
};
```

**G) Add sangria/suprimento handlers:**

```typescript
const handleAddMovement = async (amount: number, description: string) => {
  if (!activeSession) return;
  try {
    const response = await fetch('/api/cash/movements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: activeSession.id,
        type: amount < 0 ? 'Sangria' : 'Suprimento',
        amount: Math.abs(amount),
        description,
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);

    // Refresh session
    const sessionResponse = await fetch(`/api/cash/sessions/${activeSession.id}`);
    const sessionData = await sessionResponse.json();
    if (sessionData.success) {
      setActiveSession(sessionData.data.session);
    }

    setIsMovementDialogOpen(false);
    setLastAction(amount < 0 ? 'Sangria registrada.' : 'Suprimento registrado.');
    toast({ title: amount < 0 ? 'Sangria' : 'Suprimento', description: `${formatCurrency(Math.abs(amount))} - ${description}` });
  } catch (error) {
    toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível registrar a movimentação.' });
  }
};
```

**H) Modify `finishSale` to create cash movement:**

After `await addSale(saleData);` in the `finishSale` function, add:

```typescript
// Register cash movement if session is active
if (activeSession && (details.paymentMethod === 'Dinheiro' || details.paymentMethod === 'PIX' || details.paymentMethod === 'Cartão')) {
  try {
    await fetch('/api/cash/movements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: activeSession.id,
        type: 'Venda',
        paymentMethod: details.paymentMethod,
        amount: subtotal,
        referenceId: saleData.customerId,
        description: `Venda ${details.paymentMethod} - ${totalItems} itens`,
      }),
    });
    // Refresh session
    const sessionResponse = await fetch(`/api/cash/sessions/${activeSession.id}`);
    const sessionData = await sessionResponse.json();
    if (sessionData.success) setActiveSession(sessionData.data.session);
  } catch {
    // Sale was created but movement failed - log but don't block
    console.error('Erro ao registrar movimentação de caixa');
  }
}
```

**I) Add CashSessionBar in the JSX (before the top bar):**

```tsx
{activeSession && (
  <CashSessionBar
    session={activeSession}
    employeeName={`${authenticatedEmployee.firstName} ${authenticatedEmployee.lastName}`}
    onSangria={() => { setMovementType('Sangria'); setIsMovementDialogOpen(true); }}
    onSuprimento={() => { setMovementType('Suprimento'); setIsMovementDialogOpen(true); }}
    onClose={() => {
      if (cartItems.length > 0) {
        toast({ variant: 'destructive', title: 'Carrinho não vazio', description: 'Finalize ou cancele a venda atual antes de fechar o caixa.' });
        return;
      }
      setIsClosingDialogOpen(true);
    }}
  />
)}
```

**J) Add dialogs in the JSX (after existing dialogs):**

```tsx
<CashOpeningDialog
  isOpen={isOpeningDialogOpen}
  employee={authenticatedEmployee}
  onConfirm={handleOpenSession}
  onCancel={handleLogout}
/>
<CashClosingDialog
  isOpen={isClosingDialogOpen}
  session={activeSession!}
  onConfirm={handleCloseSession}
  onCancel={() => setIsClosingDialogOpen(false)}
/>
<CashMovementDialog
  isOpen={isMovementDialogOpen}
  type={movementType}
  onConfirm={handleAddMovement}
  onCancel={() => setIsMovementDialogOpen(false)}
/>
```

**K) Modify logout to NOT close session (only disconnects operator):**

The existing `handleLogout` should remain as-is (it removes from sessionStorage and redirects). The session stays open.

- [ ] **Step 2: Run typecheck**

Run: `npm run typecheck`
Expected: PASS (may have some type issues to fix)

- [ ] **Step 3: Fix any type errors and verify**

Fix any TypeScript errors found in Step 2.

- [ ] **Step 4: Commit**

```bash
git add src/app/pdv/page.tsx
git commit -m "feat(pdv): integrate cash session enforcement with PIN login"
```

---

### Task 8: Integrate Cash Movement with Sales API

**Files:**
- Modify: `src/app/api/sales/route.ts`

**Interfaces:**
- Consumes: `CashRepository`
- Produces: Automatic cash movement creation on sale

- [ ] **Step 1: Add cash movement creation to sales POST**

In `src/app/api/sales/route.ts`, in the POST handler, after the sale is created and stock is updated (around line 204), add:

```typescript
// Create cash movement if there's an active session for the employee
try {
  const { getCashRepository } = await import('@/lib/repositories/cash.repository');
  const cashRepo = getCashRepository();

  // Find active session (we need employeeId from the sale, but it's not in the schema)
  // For now, we'll rely on the client-side integration from Task 7
  // Server-side integration can be added when employeeId is added to the sales table
} catch {
  // Cash movement integration is optional - don't block sales
}
```

Note: The primary cash movement integration is done client-side in Task 7 (PDV page). This task adds a placeholder for future server-side integration when the `sales` table gets an `employeeId` column.

- [ ] **Step 2: Run typecheck**

Run: `npm run typecheck`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add src/app/api/sales/route.ts
git commit -m "feat(api): add cash movement integration placeholder in sales route"
```

---

### Task 9: Cash Register Reports Page

**Files:**
- Create: `src/app/caixa/page.tsx`
- Create: `src/app/caixa/components/session-list.tsx`
- Create: `src/app/caixa/components/session-detail.tsx`
- Modify: `src/components/layout/sidebar.tsx`

**Interfaces:**
- Consumes: API routes from Task 5
- Produces: Cash register reports page at `/caixa`

- [ ] **Step 1: Add Caixa to sidebar**

In `src/components/layout/sidebar.tsx`, add to the `menuItems` array:

```typescript
{ href: '/caixa', label: 'Caixa', icon: Calculator, grad: ['#10B981', '#059669'] },
```

Import `Calculator` from `lucide-react` if not already imported.

- [ ] **Step 2: Create session-list component**

Create `src/app/caixa/components/session-list.tsx`:

```tsx
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Eye, Lock, Unlock } from 'lucide-react';

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const formatDate = (date: Date) =>
  new Date(date).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

type Session = {
  id: string;
  employeeId: string;
  status: 'Aberto' | 'Fechado';
  openingBalance: number;
  closingBalance?: number;
  expectedBalance: number;
  difference?: number;
  totalSales: number;
  openedAt: Date;
  closedAt?: Date;
};

type SessionListProps = {
  onSelectSession: (sessionId: string) => void;
};

export function SessionList({ onSelectSession }: SessionListProps) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await fetch('/api/cash/sessions?limit=50');
      const data = await response.json();
      setSessions(data.data || []);
    } catch {
      console.error('Erro ao carregar sessões');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map(i => <Skeleton key={i} className="h-40" />)}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {sessions.map(session => (
        <Card key={session.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onSelectSession(session.id)}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">
                {formatDate(session.openedAt)}
              </CardTitle>
              <Badge variant={session.status === 'Aberto' ? 'default' : 'secondary'}>
                {session.status === 'Aberto' ? <Unlock className="mr-1 h-3 w-3" /> : <Lock className="mr-1 h-3 w-3" />}
                {session.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Abertura:</span>
                <span className="font-bold">{formatCurrency(session.openingBalance)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Vendas:</span>
                <span className="font-bold text-green-600">{formatCurrency(session.totalSales)}</span>
              </div>
              {session.status === 'Fechado' && session.difference !== undefined && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Diferença:</span>
                  <span className={`font-bold ${session.difference >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {session.difference >= 0 ? '+' : ''}{formatCurrency(session.difference)}
                  </span>
                </div>
              )}
            </div>
            <Button variant="outline" size="sm" className="w-full mt-3" onClick={(e) => { e.stopPropagation(); onSelectSession(session.id); }}>
              <Eye className="mr-1 h-3 w-3" />
              Ver Detalhes
            </Button>
          </CardContent>
        </Card>
      ))}
      {sessions.length === 0 && (
        <div className="col-span-full text-center py-8 text-muted-foreground">
          Nenhuma sessão de caixa encontrada.
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Create session-detail component**

Create `src/app/caixa/components/session-detail.tsx`:

```tsx
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, ArrowDownUp, ShoppingCart, AlertTriangle } from 'lucide-react';

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const formatDate = (date: Date) =>
  new Date(date).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

type SessionDetailProps = {
  sessionId: string;
  onBack: () => void;
};

export function SessionDetail({ sessionId, onBack }: SessionDetailProps) {
  const [report, setReport] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, [sessionId]);

  const fetchReport = async () => {
    try {
      const response = await fetch(`/api/cash/sessions/${sessionId}`);
      const data = await response.json();
      setReport(data.data);
    } catch {
      console.error('Erro ao carregar detalhes');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (!report) return <div className="text-center py-8 text-muted-foreground">Sessão não encontrada.</div>;

  const { session, summary } = report;

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBack}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Voltar
      </Button>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Sessão de Caixa</h2>
          <p className="text-muted-foreground">{formatDate(session.openedAt)} {session.closedAt ? `- ${formatDate(session.closedAt)}` : ''}</p>
        </div>
        <Badge variant={session.status === 'Aberto' ? 'default' : 'secondary'}>
          {session.status}
        </Badge>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Abertura</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{formatCurrency(summary.openingBalance)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Esperado</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{formatCurrency(summary.expectedBalance)}</p></CardContent>
        </Card>
        {summary.cashInHand !== null && (
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Contado</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{formatCurrency(summary.cashInHand)}</p></CardContent>
          </Card>
        )}
        {summary.difference !== null && (
          <Card className={summary.difference >= 0 ? 'bg-green-50' : 'bg-red-50'}>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Diferença</CardTitle></CardHeader>
            <CardContent>
              <p className={`text-2xl font-bold flex items-center gap-1 ${summary.difference >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {summary.difference < 0 && <AlertTriangle className="h-5 w-5" />}
                {summary.difference >= 0 ? '+' : ''}{formatCurrency(summary.difference)}
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Movements */}
      <Card>
        <CardHeader><CardTitle>Movimentações</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {session.movements?.map((m: any) => (
              <div key={m.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${m.type === 'Venda' ? 'bg-green-100' : m.type === 'Sangria' ? 'bg-red-100' : 'bg-blue-100'}`}>
                    {m.type === 'Venda' ? <ShoppingCart className="h-4 w-4 text-green-600" /> : <ArrowDownUp className={`h-4 w-4 ${m.type === 'Sangria' ? 'text-red-600' : 'text-blue-600'}`} />}
                  </div>
                  <div>
                    <p className="font-medium">{m.description}</p>
                    <p className="text-xs text-muted-foreground">{m.type} {m.paymentMethod ? `- ${m.paymentMethod}` : ''}</p>
                  </div>
                </div>
                <span className={`font-bold ${m.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {m.amount >= 0 ? '+' : ''}{formatCurrency(m.amount)}
                </span>
              </div>
            ))}
            {(!session.movements || session.movements.length === 0) && (
              <p className="text-center text-muted-foreground py-4">Nenhuma movimentação registrada.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
```

- [ ] **Step 4: Create caixa page**

Create `src/app/caixa/page.tsx`:

```tsx
'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { SessionList } from './components/session-list';
import { SessionDetail } from './components/session-detail';

export default function CaixaPage() {
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Controle de Caixa" />

      {selectedSessionId ? (
        <SessionDetail
          sessionId={selectedSessionId}
          onBack={() => setSelectedSessionId(null)}
        />
      ) : (
        <SessionList onSelectSession={setSelectedSessionId} />
      )}
    </div>
  );
}
```

- [ ] **Step 5: Run typecheck**

Run: `npm run typecheck`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/app/caixa/ src/components/layout/sidebar.tsx
git commit -m "feat(reports): add cash register reports page with session list and detail"
```

---

### Task 10: Final Integration and Verification

**Files:**
- Modify: `src/app/pdv/page.tsx` (final fixes)
- Modify: `scripts/init-database.js` (add demo PINs)

**Interfaces:**
- Consumes: All previous tasks
- Produces: Fully functional system

- [ ] **Step 1: Add demo PINs to init-database.js**

In `scripts/init-database.js`, add PIN hashes for the demo employees. Add after the employee insert statements:

```javascript
// Set demo PINs (1234 for all employees)
const bcrypt = require('bcryptjs');
const demoPinHash = bcrypt.hashSync('1234', 12);
db.exec(`UPDATE employees SET pin = '${demoPinHash}'`);
console.log('  • PINs demo configurados (1234 para todos)');
```

Note: This requires adding `bcryptjs` as a dependency of the init script. Add to the top of the file:

```javascript
// At the top, after requires
let bcrypt;
try {
  bcrypt = require('bcryptjs');
} catch {
  console.log('⚠️ bcryptjs não encontrado, PINs demo não configurados');
}
```

- [ ] **Step 2: Rebuild database**

Run: `node scripts/init-database.js`
Expected: Database recreated with new tables and demo PINs

- [ ] **Step 3: Run dev server and test manually**

Run: `npm run dev`
Test:
1. Go to `/pdv`
2. Select employee → Enter PIN `1234`
3. Should see cash opening dialog
4. Enter opening balance → Open cash
5. Add items to cart → Complete sale (Cash/PIX)
6. Verify cash movement appears
7. Try sangria/suprimento
8. Close cash → Verify reconciliation
9. Go to `/caixa` → Verify session appears

- [ ] **Step 4: Run typecheck**

Run: `npm run typecheck`
Expected: PASS

- [ ] **Step 5: Run lint**

Run: `npm run lint`
Expected: PASS (or only pre-existing warnings)

- [ ] **Step 6: Final commit**

```bash
git add -A
git commit -m "feat: complete cash register control system with PIN, sessions, and reconciliation"
```
