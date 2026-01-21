# 🎯 Plano de Implementação: Loja2026 PDV Desktop (Tauri + SQLite)

## 📋 Status Atual
- ✅ Análise completa
- ✅ Tecnologia escolhida: Tauri + SQLite + Drizzle ORM
- ✅ Arquitetura definida
- 🔄 Iniciando Fase 1: Base Setup

---

## 🏗️ Fase 1: Dia 1-2 - Base Setup (HOJE)

### 📦 Tarefas para Implementar

#### **1.1 Setup do Projeto Tauri** ⏱️
- [ ] Instalar dependências Tauri
- [ ] Configurar estrutura `src-tauri/`
- [ ] Criar `tauri.conf.json` base
- [ ] Setup do `package.json` com scripts Tauri
- [ ] Criar estrutura de pastas `build/` para ícones

#### **1.2 Database Layer** ⏱️
- [ ] Instalar `better-sqlite3` e `drizzle-orm`
- [ ] Criar pasta `src/lib/database/`
- [ ] Definir `src/lib/database/schema.ts` (Drizzle)
- [ ] Criar `src/lib/database/sqlite.ts` (configuração)
- [ ] Setup do Drizzle config

#### **1.3 Repository Pattern** ⏱️
- [ ] Criar `src/lib/repositories/base.repository.ts` (interface)
- [ ] Criar `src/lib/repositories/sqlite.repository.ts` (implementação)
- [ ] Criar `src/lib/repositories/database.port.ts` (adapter)
- [ ] Criar `src/lib/adapters/sqlite.adapter.ts`

#### **1.4 Estrutura Básica** ⏱️
- [ ] Criar `src/lib/migrations/migrator.ts`
- [ ] Criar `src/lib/utils/validations.ts`
- [ ] Criar pasta `build/icons/` básica

#### **1.5 Build Configuration** ⏱️
- [ ] Configurar build Tauri no `package.json`
- [ ] Setup de desenvolvimento local
- [ ] Testar build básico sem frontend

---

## 📝 Detalhes Técnicos

### **📦 Dependências Adicionar**
```json
{
  "dependencies": {
    "better-sqlite3": "^8.7.0",
    "drizzle-orm": "^0.29.0",
    "@tauri-apps/api": "^1.5.0"
  },
  "devDependencies": {
    "@tauri-apps/cli": "^1.5.0"
  }
}
```

### **🏗️ Estrutura de Pastas**
```
src/
├── lib/
│   ├── database/
│   │   ├── schema.ts           # Schema Drizzle completo
│   │   ├── sqlite.ts           # Config SQLite
│   │   ├── migrations/         # Scripts de migração
│   │   └── seed.ts            # Dados iniciais
│   ├── repositories/
│   │   ├── base.repository.ts  # Interface base
│   │   ├── sqlite.repository.ts # Implementação SQLite
│   │   ├── products.repository.ts
│   │   ├── sales.repository.ts
│   │   └── customers.repository.ts
│   ├── adapters/
│   │   ├── database.port.ts  # Port padrão
│   │   └── sqlite.adapter.ts  # Adaptador SQLite
│   └── utils/
│       ├── validations.ts     # Validações
│       └── migrator.ts      # Util de migração
└── desktop/
    ├── src-tauri/
    │   ├── main.rs             # Backend Rust
    │   ├── commands.rs         # Commands Tauri
    │   └── database.rs         # Operações SQL
    └── tauri.conf.json           # Config Tauri
```

### **🗃️ Schema SQL Inicial**
```sql
-- Tabelas principais otimizadas para PDV
CREATE TABLE stores (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    document TEXT UNIQUE,
    logo_url TEXT,
    phone TEXT,
    email TEXT,
    address TEXT,
    created_at INTEGER DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    color TEXT DEFAULT '#6366f1',
    created_at INTEGER DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
    id TEXT PRIMARY KEY,
    sku TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    category_id TEXT REFERENCES categories(id),
    cost_price REAL NOT NULL,
    sale_price REAL NOT NULL,
    stock INTEGER DEFAULT 0,
    min_stock INTEGER DEFAULT 5,
    brand TEXT NOT NULL,
    gender TEXT NOT NULL CHECK(gender IN ('Masculino','Feminino','Unissex')),
    color TEXT NOT NULL,
    size TEXT NOT NULL,
    material TEXT,
    supplier_id TEXT REFERENCES suppliers(id),
    barcode TEXT UNIQUE,
    image_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at INTEGER DEFAULT CURRENT_TIMESTAMP,
    updated_at INTEGER DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX idx_products_active ON products(is_active);
CREATE INDEX idx_products_search ON products(name, barcode, sku);
CREATE INDEX idx_products_barcode ON products(barcode);
```

---

## 🚀 Checklist de Implementação

### **Setup Projeto** ⏱️
- [ ] `npm install better-sqlite3 drizzle-orm @tauri-apps/cli @tauri-apps/api`
- [ ] `npm install -D @tauri-apps/cli`
- [ ] Criar pasta `src-tauri/`
- [ ] Criar `tauri.conf.json` inicial

### **Database Layer** ⏱️
- [ ] Definir schema Drizzle completo
- [ ] Configurar conexão SQLite
- [ ] Implementar migrator
- [ ] Criar seed de dados

### **Repository Pattern** ⏱️
- [ ] Implementar interface base
- [ ] Implementar adaptador SQLite
- [ ] Implementar repositórios principais
- [ ] Testar CRUD básico

### **Build Tauri** ⏱️
- [ ] Configurar build scripts
- [ ] Criar ícones básicos
- [ ] Testar build simples
- [ ] Testar desenvolvimento local

---

## 🎯 Objetivo do Dia

### **Meta Principal**
Terminar o dia com:
- ✅ Projeto Tauri configurado
- ✅ Database funcional com schema completo
- ✅ CRUD básico operando
- ✅ Build funcionando
- ✅ Ambiente de desenvolvimento pronto

### **Critérios de Sucesso**
- [ ] `npm run tauri dev` inicia sem erros
- [ ] `npm run tauri build` gera executável
- [ ] Database criada com schema correto
- [ ] Migração do localStorage funciona
- [ ] Pelo menos 3 repositórios implementados

---

## 🔧 Comandos Úteis

### **Desenvolvimento**
```bash
# Iniciar frontend Next.js
npm run dev

# Iniciar Tauri (em terminal separado)
npm run tauri dev

# Build para produção
npm run tauri build

# Gerar pacotes
npm run tauri build
npm run tauri bundle
```

### **Database**
```bash
# Verificar schema
npm run db:generate

# Rodar migrações
npm run db:migrate

# Gerar seed
npm run db:seed
```

---

## 📝 Notas de Implementação

### **🚨 Pontos Críticos**
1. **Performance**: Usar prepared statements, evitar N+1 queries
2. **Segurança**: Validar inputs, usar prepared statements
3. **Error Handling**: Implementar try/catch robusto em todas as operações
4. **Backup**: Implementar backup automático em cada operação crítica

### **💡 Dicas de Desenvolvimento**
1. **Testar isoladamente**: Primeiro database, depois repositórios
2. **Usar TypeScript estrito**: Evitar `any`, tipar tudo
3. **Performance first**: Priorizar queries otimizadas desde início
4. **Validação frontend**: Validação no frontend e backend

### **🔄 Fluxo de Trabalho**
1. Implementar estrutura base
2. Criar database e schema
3. Implementar repositórios
4. Integrar com frontend
5. Testar performance
6. Corrigir bugs e otimizar

---

## 📊 Métricas de Desenvolvimento

### **Até o Final do Dia**
- [ ] Tempo total: ~8 horas
- [ ] Features implementadas: 15+
- [ ] Arquivos criados: 12+
- [ ] Testes executados: 5+
- [ ] Bugs resolvidos: 3+

### **Próxima Fase**
- Fase 2: Dia 3-4 - Migration Completa
- Fase 3: Dia 5-6 - Features PDV
- Fase 4: Dia 7-8 - Integration & Testing
- Fase 5: Dia 9-10 - Build & Distribution

---

## 🎯 Comando de Partida

```bash
# 1. Instalar dependências
npm install better-sqlite3 drizzle-orm @tauri-apps/cli @tauri-apps/api

# 2. Instalar dev dependencies  
npm install -D @tauri-apps/cli

# 3. Criar estrutura inicial
mkdir -p src-tauri/src
mkdir -p src/lib/{database,repositories,adapters,utils}
mkdir -p src/lib/database/migrations
mkdir -p build/icons

# 4. Iniciar implementação
echo "🚀 Iniciando implementação da Fase 1..."
echo "📋 Foco em: Setup + Database + Repository Pattern"
echo "⏰ Meta: 8 horas de desenvolvimento focado"
```

---

*Última atualização: 21/01/2026*
*Status: ✅ Plano definido, pronto para implementação*
*Próximo passo: 👉 **Dar "GO" para começar a Fase 1**