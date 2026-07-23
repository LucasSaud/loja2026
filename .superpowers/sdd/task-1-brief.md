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

