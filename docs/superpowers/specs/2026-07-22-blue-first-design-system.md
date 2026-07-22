# Design Spec: Blue-First Design System + Tauri Removal

**Date:** 2026-07-22  
**Status:** Approved  
**Author:** opencode (big-pickle)

---

## 1. Overview

Unify the entire Loja2026 web design system around a "Blue-First" color palette aligned with the PDV (POS terminal) blue scheme. Remove the Tauri desktop app entirely. No separate accent color — everything revolves around blue.

### Goals
- Consistent visual identity across all pages (PDV, dashboard, CRUD pages, reports)
- Remove Tauri desktop wrapper completely
- Maintain PT Sans + Inter typography
- Remove dark mode
- Single-theme (light only) design system

### Non-Goals
- Redesigning page layouts or data flows
- Changing business logic
- Adding new features

---

## 2. Tauri Removal

### Files/Directories to Delete
- `src-tauri/` (entire directory)
- `run-tauri.sh`

### Dependencies to Remove from `package.json`
- `@tauri-apps/api` (runtime dependency)
- `@tauri-apps/cli` (dev dependency)

### Scripts to Remove from `package.json`
- `"tauri": "tauri dev"`
- `"build:tauri": "npm run build && tauri build"`
- `"dist": "tauri build"`
- `"icons": "node src-tauri/scripts/build-icons.js"`

### Code to Modify
- `src/lib/database/sqlite.ts`: Remove Tauri database path logic (lines 17-22). Use only `.database/loja2026.db` path.

---

## 3. Color System (CSS Variables)

### Primary Palette
All tokens use HSL values without the `hsl()` wrapper (shadcn convention).

```css
:root {
  /* Primary - Blue */
  --primary: 217 91% 60%;           /* blue-600 */
  --primary-foreground: 0 0% 100%;  /* white */

  /* Secondary - Light Blue */
  --secondary: 214 95% 97%;         /* blue-50 */
  --secondary-foreground: 222 47% 11%; /* blue-900 */

  /* Accent - Soft Blue */
  --accent: 214 95% 93%;            /* blue-100 */
  --accent-foreground: 222 47% 11%; /* blue-900 */

  /* Destructive - Red (semantic, not brand) */
  --destructive: 0 84% 60%;         /* red-500 */
  --destructive-foreground: 0 0% 100%; /* white */

  /* Success - Green (semantic, not brand) */
  --success: 142 71% 45%;           /* green-500 */
  --success-foreground: 0 0% 100%;  /* white */

  /* Surfaces */
  --background: 0 0% 100%;          /* white */
  --foreground: 222 47% 11%;        /* blue-900 */
  --card: 0 0% 100%;                /* white */
  --card-foreground: 222 47% 11%;   /* blue-900 */
  --popover: 0 0% 100%;             /* white */
  --popover-foreground: 222 47% 11%; /* blue-900 */
  --muted: 214 95% 97%;             /* blue-50 */
  --muted-foreground: 213 94% 68%;  /* blue-400 */

  /* Borders & Inputs */
  --border: 213 94% 92%;            /* blue-200 */
  --input: 213 94% 92%;             /* blue-200 */
  --ring: 217 91% 60%;              /* blue-600 */

  /* Radius */
  --radius: 0.5rem;

  /* Sidebar */
  --sidebar-background: 222 47% 11%;    /* blue-900 */
  --sidebar-foreground: 0 0% 100%;      /* white */
  --sidebar-primary: 0 0% 100%;         /* white */
  --sidebar-primary-foreground: 222 47% 11%; /* blue-900 */
  --sidebar-accent: 222 47% 15%;        /* blue-800 */
  --sidebar-accent-foreground: 0 0% 100%; /* white */
  --sidebar-border: 222 47% 15%;        /* blue-800 */
  --sidebar-ring: 217 91% 60%;          /* blue-600 */

  /* Charts */
  --chart-1: 217 91% 60%;    /* blue-600 */
  --chart-2: 199 89% 48%;    /* sky-500 */
  --chart-3: 225 73% 57%;    /* indigo-500 */
  --chart-4: 189 94% 43%;    /* cyan-500 */
  --chart-5: 213 94% 68%;    /* blue-400 */
}
```

### Dark Mode
**REMOVED.** Delete the `.dark` class variables entirely. Remove `next-themes` ThemeProvider. Set `class="light"` on `<html>`.

---

## 4. Sidebar Navigation Gradients

Each menu item uses a blue-family gradient (different saturations/hues within blue/indigo/sky):

| Route | Gradient |
|-------|----------|
| `/` Inicio | `#3B82F6 → #1D4ED8` (blue-500 → blue-700) |
| `/pdv` PDV | `#6366F1 → #4338CA` (indigo-500 → indigo-700) |
| `/vendas` | `#0EA5E9 → #0369A1` (sky-500 → sky-700) |
| `/produtos` | `#38BDF8 → #0284C7` (sky-400 → sky-600) |
| `/categorias` | `#60A5FA → #2563EB` (blue-400 → blue-600) |
| `/clientes` | `#818CF8 → #4F46E5` (indigo-400 → indigo-600) |
| `/funcionarios` | `#7DD3FC → #0284C7` (sky-300 → sky-600) |
| `/fornecedores` | `#93C5FD → #2563EB` (blue-300 → blue-600) |
| `/relatorios` | `#A5B4FC → #4F46E5` (indigo-300 → indigo-600) |
| `/configuracoes` | `#CBD5E1 → #475569` (slate-300 → slate-600) |

Logo tile: `#0EA5E9 → #1D4ED8` (sky-500 → blue-700)

---

## 5. Dashboard Cards

| Card | Current | New |
|------|---------|-----|
| Receita Total | `bg-emerald-500` | `bg-blue-500` |
| Valores Pendentes | `bg-amber-500` | `bg-sky-500` |
| Clientes Ativos | `bg-blue-500` | `bg-indigo-500` |
| Vendas Hoje | `bg-purple-500` | `bg-blue-600` |
| Itens em Estoque | `bg-orange-500` | `bg-cyan-500` |

All cards: white text on blue backgrounds with appropriate icon.

---

## 6. Button Variants

| Variant | Classes |
|---------|---------|
| Primary | `bg-blue-600 text-white hover:bg-blue-700` |
| Secondary | `bg-blue-100 text-blue-900 hover:bg-blue-200` |
| Destructive | `bg-red-600 text-white hover:bg-red-700` |
| Success | `bg-green-600 text-white hover:bg-green-700` |
| Ghost | `hover:bg-blue-50 text-blue-900` |
| Outline | `border-blue-200 text-blue-900 hover:bg-blue-50` |

---

## 7. Typography (No Changes)

- **Body:** PT Sans (font-body)
- **Headings:** Inter (font-headline)
- **Code:** monospace

---

## 8. Pages Affected

All pages under `src/app/` need color audit. Key pages:

| Page | Changes |
|------|---------|
| Dashboard (`/`) | Card colors → blue family |
| PDV (`/pdv`) | Already blue-aligned, no changes needed |
| Sidebar (`sidebar.tsx`) | Gradient colors → blue family |
| All CRUD pages | CSS variable references (auto via globals.css) |
| Settings (`/configuracoes`) | NFe dialogs use semantic colors (keep) |

---

## 9. Implementation Order

1. **Delete Tauri** — Remove files, dependencies, scripts, database path logic
2. **Update CSS Variables** — globals.css light theme only (remove dark mode vars)
3. **Remove Dark Mode** — Remove ThemeProvider, set light-only
4. **Update Tailwind Config** — Add success color, update chart colors
5. **Update Sidebar Gradients** — sidebar.tsx
6. **Update Dashboard Cards** — page.tsx
7. **Audit All Pages** — Ensure no hardcoded wrong colors remain
8. **Update components.json** — If needed
9. **Run typecheck + lint** — Verify no errors
10. **Build verification** — `npm run build` passes

---

## 10. Risk Assessment

| Risk | Mitigation |
|------|------------|
| Breaking shadcn/ui components | Only CSS variables change, component structure stays |
| PDV regression | PDV already uses hardcoded blue, verify no CSS variable conflicts |
| Dark mode code remnants | Thoroughly remove ThemeProvider + .dark variables |
| Tauri references in code | Search all files for `tauri` after deletion |
