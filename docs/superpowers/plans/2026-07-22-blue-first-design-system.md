# Blue-First Design System + Tauri Removal — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Unify the Loja2026 design system around a Blue-First palette, remove Tauri desktop wrapper, remove dark mode — all in one coordinated effort.

**Architecture:** CSS variables in `globals.css` drive all shadcn/ui component colors. Tailwind config maps those variables. Sidebar gradients and dashboard cards are hardcoded Tailwind classes that need manual updates. Tauri is a standalone desktop wrapper with no code imports.

**Tech Stack:** Next.js 16, React 19, Tailwind CSS 3.4, shadcn/ui (Radix), next-themes (to be removed)

## Global Constraints

- Portuguese (pt-BR) UI text throughout
- Currency: BRL (`toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })`)
- Fonts: PT Sans (body) + Inter (headings) — no changes
- shadcn/ui components: 37 installed, structure unchanged
- No business logic changes
- Verify with `npm run typecheck` and `npm run lint` after each task

---

### Task 1: Delete Tauri Desktop Wrapper

**Files:**
- Delete: `src-tauri/` (entire directory)
- Delete: `run-tauri.sh`

**Interfaces:**
- Consumes: nothing
- Produces: cleaner project root, no desktop wrapper

- [ ] **Step 1: Delete src-tauri directory**

```bash
rm -rf src-tauri
```

- [ ] **Step 2: Delete run-tauri.sh**

```bash
rm run-tauri.sh
```

- [ ] **Step 3: Verify deletion**

```bash
ls src-tauri 2>&1 || echo "DELETED OK"
ls run-tauri.sh 2>&1 || echo "DELETED OK"
```

Expected: Both show "No such file or directory" + "DELETED OK"

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: remove Tauri desktop wrapper"
```

---

### Task 2: Remove Tauri Dependencies and Scripts from package.json

**Files:**
- Modify: `package.json`

**Interfaces:**
- Consumes: Task 1 (Tauri files deleted)
- Produces: clean package.json with no Tauri references

- [ ] **Step 1: Remove Tauri scripts**

In `package.json`, remove these 4 scripts:
```json
"tauri": "tauri dev",
"build:tauri": "npm run build && tauri build",
"dist": "tauri build",
"icons": "node src-tauri/scripts/build-icons.js",
```

- [ ] **Step 2: Remove Tauri runtime dependency**

In `package.json` `dependencies`, remove:
```json
"@tauri-apps/api": "^2.9.1",
```

- [ ] **Step 3: Remove Tauri dev dependency**

In `package.json` `devDependencies`, remove:
```json
"@tauri-apps/cli": "^2.9.6",
```

- [ ] **Step 4: Run npm install to update lockfile**

```bash
npm install
```

- [ ] **Step 5: Verify no Tauri references remain in package.json**

```bash
grep -i "tauri" package.json
```

Expected: No output (no matches)

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: remove Tauri dependencies and scripts from package.json"
```

---

### Task 3: Remove Tauri Database Path Logic

**Files:**
- Modify: `src/lib/database/sqlite.ts:17-22`

**Interfaces:**
- Consumes: Task 1 (Tauri directory deleted)
- Produces: simplified database path (only `.database/loja2026.db`)

- [ ] **Step 1: Replace Tauri DB path logic**

In `src/lib/database/sqlite.ts`, replace lines 17-22:

**Old code:**
```typescript
  // Check for Tauri database first, then fall back to development database
  const tauriDbPath = path.join(process.cwd(), 'src-tauri', 'loja2026.db');
  const devDbPath = path.join(process.cwd(), '.database', 'loja2026.db');

  // Use Tauri database if it exists (when running in Tauri dev mode)
  const dbPath = require('fs').existsSync(tauriDbPath) ? tauriDbPath : devDbPath;
```

**New code:**
```typescript
  const dbPath = path.join(process.cwd(), '.database', 'loja2026.db');
```

- [ ] **Step 2: Run typecheck**

```bash
npm run typecheck
```

Expected: PASS (no errors)

- [ ] **Step 3: Commit**

```bash
git add src/lib/database/sqlite.ts
git commit -m "chore: remove Tauri database path logic"
```

---

### Task 4: Update CSS Variables — Blue-First Light Theme

**Files:**
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: nothing (foundation for all UI)
- Produces: new color tokens used by all shadcn/ui components

- [ ] **Step 1: Replace the light theme CSS variables**

In `src/app/globals.css`, replace the entire `:root` block inside `@layer base` (lines 32-66) with:

```css
  :root {
    /* Primary - Blue */
    --primary: 217 91% 60%;
    --primary-foreground: 0 0% 100%;

    /* Secondary - Light Blue */
    --secondary: 214 95% 97%;
    --secondary-foreground: 222 47% 11%;

    /* Accent - Soft Blue */
    --accent: 214 95% 93%;
    --accent-foreground: 222 47% 11%;

    /* Destructive - Red */
    --destructive: 0 84% 60%;
    --destructive-foreground: 0 0% 100%;

    /* Success - Green */
    --success: 142 71% 45%;
    --success-foreground: 0 0% 100%;

    /* Surfaces */
    --background: 0 0% 100%;
    --foreground: 222 47% 11%;
    --card: 0 0% 100%;
    --card-foreground: 222 47% 11%;
    --popover: 0 0% 100%;
    --popover-foreground: 222 47% 11%;
    --muted: 214 95% 97%;
    --muted-foreground: 213 94% 68%;

    /* Borders & Inputs */
    --border: 213 94% 92%;
    --input: 213 94% 92%;
    --ring: 217 91% 60%;

    /* Radius */
    --radius: 0.5rem;

    /* Sidebar */
    --sidebar-background: 222 47% 11%;
    --sidebar-foreground: 0 0% 100%;
    --sidebar-primary: 0 0% 100%;
    --sidebar-primary-foreground: 222 47% 11%;
    --sidebar-accent: 222 47% 15%;
    --sidebar-accent-foreground: 0 0% 100%;
    --sidebar-border: 222 47% 15%;
    --sidebar-ring: 217 91% 60%;

    /* Charts */
    --chart-1: 217 91% 60%;
    --chart-2: 199 89% 48%;
    --chart-3: 225 73% 57%;
    --chart-4: 189 94% 43%;
    --chart-5: 213 94% 68%;
  }
```

- [ ] **Step 2: Delete the entire `.dark` block**

Remove lines 67-100 (the `.dark { ... }` block) entirely from `globals.css`.

- [ ] **Step 3: Remove trailing whitespace**

Remove the trailing whitespace/blank lines at the end of the file (after line 110).

- [ ] **Step 4: Verify file structure**

The file should now have:
1. `@tailwind` directives
2. Font `@layer base` block
3. PDV tile CSS variables (`:root` with `--pdv-*`)
4. Media queries for PDV tiles
5. `@layer base` with `:root` containing all new color variables
6. `@layer base` with `*` border and `body` bg/fg

- [ ] **Step 5: Commit**

```bash
git add src/app/globals.css
git commit -m "feat: update CSS variables to Blue-First light-only theme"
```

---

### Task 5: Remove Dark Mode Infrastructure

**Files:**
- Modify: `src/app/root-layout-client.tsx`
- Modify: `src/app/layout.tsx`
- Delete: `src/components/theme-toggle-button.tsx`
- Modify: `tailwind.config.ts`

**Interfaces:**
- Consumes: Task 4 (dark mode CSS vars removed)
- Produces: light-only app, no theme switching

- [ ] **Step 1: Remove ThemeProvider from root-layout-client.tsx**

In `src/app/root-layout-client.tsx`:

Remove the import:
```typescript
import { ThemeProvider } from 'next-themes';
```

Remove the `suppressHydrationWarning` wrapper — replace the JSX to remove `<ThemeProvider>`:

**Current JSX (lines 49-69):**
```tsx
  return (
    <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
    >
      <ErrorBoundary ...>
        <DataProvider>
          ...
        </DataProvider>
      </ErrorBoundary>
      <Toaster />
    </ThemeProvider>
  );
```

**New JSX:**
```tsx
  return (
      <ErrorBoundary
        onError={(error, errorInfo) => {
          console.error('Application Error:', error, errorInfo);
        }}
      >
        <DataProvider>
          <APIErrorHandler />
          <AppDynamicTitle />
          <LayoutComponent>{children}</LayoutComponent>
        </DataProvider>
      </ErrorBoundary>
      <Toaster />
  );
```

- [ ] **Step 2: Remove suppressHydrationWarning from layout.tsx**

In `src/app/layout.tsx`, change:
```tsx
<html lang="pt-BR" suppressHydrationWarning>
```
to:
```tsx
<html lang="pt-BR">
```

- [ ] **Step 3: Delete theme-toggle-button.tsx**

```bash
rm src/components/theme-toggle-button.tsx
```

- [ ] **Step 4: Remove darkMode from tailwind.config.ts**

In `tailwind.config.ts`, remove line 4:
```typescript
darkMode: ['class'],
```

- [ ] **Step 5: Run typecheck**

```bash
npm run typecheck
```

Expected: PASS (no errors from ThemeProvider removal)

- [ ] **Step 6: Commit**

```bash
git add src/app/root-layout-client.tsx src/app/layout.tsx src/components/theme-toggle-button.tsx tailwind.config.ts
git commit -m "feat: remove dark mode infrastructure and ThemeProvider"
```

---

### Task 6: Add Success Color to Tailwind Config

**Files:**
- Modify: `tailwind.config.ts`

**Interfaces:**
- Consumes: Task 4 (--success CSS variable defined)
- Produces: `success` color available as Tailwind class (`bg-success`, `text-success`, etc.)

- [ ] **Step 1: Add success color to tailwind config**

In `tailwind.config.ts`, inside `theme.extend.colors`, after the `destructive` block, add:

```typescript
        success: {
          DEFAULT: 'hsl(var(--success))',
          foreground: 'hsl(var(--success-foreground))',
        },
```

- [ ] **Step 2: Run typecheck**

```bash
npm run typecheck
```

Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add tailwind.config.ts
git commit -m "feat: add success color token to Tailwind config"
```

---

### Task 7: Update Sidebar Gradients to Blue Family

**Files:**
- Modify: `src/components/layout/sidebar.tsx:42-53`

**Interfaces:**
- Consumes: Task 4 (blue palette established)
- Produces: sidebar with cohesive blue-family gradients

- [ ] **Step 1: Update menuItems gradient colors**

In `src/components/layout/sidebar.tsx`, replace the `menuItems` array (lines 42-53):

**Old:**
```typescript
const menuItems: MenuItem[] = [
  { href: '/', label: 'Início', icon: Home, grad: ['#2563EB', '#1E40AF'] },
  { href: '/pdv', label: 'PDV', icon: Store, grad: ['#7C3AED', '#4C1D95'] },
  { href: '/vendas', label: 'Vendas', icon: Receipt, grad: ['#DB2777', '#831843'] },
  { href: '/produtos', label: 'Produtos', icon: Shirt, grad: ['#F59E0B', '#92400E'] },
  { href: '/categorias', label: 'Categorias', icon: Tags, grad: ['#EA580C', '#7C2D12'] },
  { href: '/clientes', label: 'Clientes', icon: Users, grad: ['#10B981', '#064E3B'] },
  { href: '/funcionarios', label: 'Funcionários', icon: BookUser, grad: ['#06B6D4', '#155E75'] },
  { href: '/fornecedores', label: 'Fornecedores', icon: Truck, grad: ['#EF4444', '#7F1D1D'] },
  { href: '/relatorios', label: 'Relatórios', icon: BarChart2, grad: ['#8B5CF6', '#312E81'] },
  { href: '/configuracoes', label: 'Configurações', icon: Settings, grad: ['#64748B', '#0F172A'] },
];
```

**New:**
```typescript
const menuItems: MenuItem[] = [
  { href: '/', label: 'Início', icon: Home, grad: ['#3B82F6', '#1D4ED8'] },
  { href: '/pdv', label: 'PDV', icon: Store, grad: ['#6366F1', '#4338CA'] },
  { href: '/vendas', label: 'Vendas', icon: Receipt, grad: ['#0EA5E9', '#0369A1'] },
  { href: '/produtos', label: 'Produtos', icon: Shirt, grad: ['#38BDF8', '#0284C7'] },
  { href: '/categorias', label: 'Categorias', icon: Tags, grad: ['#60A5FA', '#2563EB'] },
  { href: '/clientes', label: 'Clientes', icon: Users, grad: ['#818CF8', '#4F46E5'] },
  { href: '/funcionarios', label: 'Funcionários', icon: BookUser, grad: ['#7DD3FC', '#0284C7'] },
  { href: '/fornecedores', label: 'Fornecedores', icon: Truck, grad: ['#93C5FD', '#2563EB'] },
  { href: '/relatorios', label: 'Relatórios', icon: BarChart2, grad: ['#A5B4FC', '#4F46E5'] },
  { href: '/configuracoes', label: 'Configurações', icon: Settings, grad: ['#CBD5E1', '#475569'] },
];
```

- [ ] **Step 2: Commit**

```bash
git add src/components/layout/sidebar.tsx
git commit -m "feat: update sidebar gradients to Blue-First palette"
```

---

### Task 8: Update Dashboard Card Colors

**Files:**
- Modify: `src/app/page.tsx:108-163`

**Interfaces:**
- Consumes: Task 4 (blue palette)
- Produces: dashboard with blue-family stat cards

- [ ] **Step 1: Update card colors in page.tsx**

Replace each card's color class:

| Line | Old | New |
|------|-----|-----|
| 108 | `bg-emerald-500` | `bg-blue-500` |
| 117 | `text-emerald-100` | `text-blue-100` |
| 120 | `bg-amber-500` | `bg-sky-500` |
| 129 | `text-amber-100` | `text-sky-100` |
| 132 | `bg-blue-500` | `bg-indigo-500` |
| 141 | `text-blue-100` | `text-indigo-100` |
| 144 | `bg-purple-500` | `bg-blue-600` |
| 151 | `text-purple-100` | `text-blue-100` |
| 154 | `bg-orange-500` | `bg-cyan-500` |
| 161 | `text-orange-100` | `text-cyan-100` |

- [ ] **Step 2: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: update dashboard card colors to Blue-First palette"
```

---

### Task 9: Update Vendas Page Card Colors

**Files:**
- Modify: `src/app/vendas/page.tsx`

**Interfaces:**
- Consumes: Task 4 (blue palette)
- Produces: vendas summary cards aligned with dashboard

- [ ] **Step 1: Update card colors in vendas/page.tsx**

Read the file to find the exact lines, then replace:

| Old | New |
|-----|-----|
| `bg-emerald-500` | `bg-blue-500` |
| `bg-amber-500` | `bg-sky-500` |
| `bg-purple-500` | `bg-blue-600` |

- [ ] **Step 2: Commit**

```bash
git add src/app/vendas/page.tsx
git commit -m "feat: update vendas page card colors to Blue-First palette"
```

---

### Task 10: Update Produtos Page Card Colors

**Files:**
- Modify: `src/app/produtos/page.tsx`

**Interfaces:**
- Consumes: Task 4 (blue palette)
- Produces: produtos summary cards aligned with dashboard

- [ ] **Step 1: Update card colors in produtos/page.tsx**

Read the file to find the exact lines, then replace:

| Old | New |
|-----|-----|
| `bg-purple-500` | `bg-blue-600` |
| `bg-amber-500` | `bg-sky-500` |
| `bg-emerald-500` | `bg-blue-500` |

- [ ] **Step 2: Commit**

```bash
git add src/app/produtos/page.tsx
git commit -m "feat: update produtos page card colors to Blue-First palette"
```

---

### Task 11: Update Relatórios Page Card Colors

**Files:**
- Modify: `src/app/relatorios/components/sales-report.tsx`

**Interfaces:**
- Consumes: Task 4 (blue palette)
- Produces: sales report summary cards aligned with dashboard

- [ ] **Step 1: Update card colors in sales-report.tsx**

Read the file to find the exact lines, then replace:

| Old | New |
|-----|-----|
| `bg-emerald-500` | `bg-blue-500` |
| `bg-amber-500` | `bg-sky-500` |
| `bg-purple-500` | `bg-blue-600` |

- [ ] **Step 2: Commit**

```bash
git add src/app/relatorios/components/sales-report.tsx
git commit -m "feat: update relatorios card colors to Blue-First palette"
```

---

### Task 12: Audit for Remaining Non-Blue Colors

**Files:**
- Search all `src/` for hardcoded color classes that don't match the blue palette

**Interfaces:**
- Consumes: Tasks 4-11 (all color updates done)
- Produces: verified clean codebase

- [ ] **Step 1: Search for remaining non-blue color classes**

```bash
rg "bg-emerald-|bg-amber-|bg-purple-|bg-orange-|bg-pink-|bg-rose-|bg-yellow-" src/ --include="*.tsx" --include="*.ts"
```

Note: `bg-yellow-100` in PDV receipt area is EXPECTED (not to be changed). `bg-red-*` and `bg-green-*` are semantic (success/error) and are EXPECTED.

- [ ] **Step 2: Search for remaining rose/pink accent references**

```bash
rg "rose-|pink-" src/ --include="*.tsx" --include="*.ts"
```

Expected: Only in PDV error states (`bg-red-600`, `text-red-500`) which are semantic.

- [ ] **Step 3: Verify no next-themes imports remain**

```bash
rg "next-themes" src/
```

Expected: No output

- [ ] **Step 4: Verify no ThemeProvider references remain**

```bash
rg "ThemeProvider" src/
```

Expected: No output

- [ ] **Step 5: Commit if any fixes were needed**

```bash
git add -A
git commit -m "chore: audit and fix remaining color references"
```

(Skip commit if no changes were needed)

---

### Task 13: Final Verification

**Files:**
- All files modified in previous tasks

**Interfaces:**
- Consumes: all previous tasks
- Produces: verified, buildable project

- [ ] **Step 1: Run typecheck**

```bash
npm run typecheck
```

Expected: PASS

- [ ] **Step 2: Run lint**

```bash
npm run lint
```

Expected: PASS (or only warnings, no errors)

- [ ] **Step 3: Run build**

```bash
npm run build
```

Expected: BUILD SUCCESS

- [ ] **Step 4: Visual verification notes**

After build succeeds, the following pages should render with the new Blue-First theme:
- Dashboard (`/`): blue-family stat cards
- Sidebar: blue-family gradients on all menu items
- All CRUD pages: blue primary buttons, blue borders, blue accents
- PDV (`/pdv`): unchanged (already blue)
- No dark mode toggle visible anywhere
