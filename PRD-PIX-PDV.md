# PRD — Pagamento PIX manual no PDV (chave estática + QR Code)

**Status:** proposto · **Autor:** Lucas · **Data:** 2026-07-20
**Escopo:** loja de roupas (PDV Loja2026) · **Tipo:** verificação manual (sem API bancária)

---

## 1. Objetivo

Permitir que a lojista configure **uma chave PIX própria** (ex.: chave da Nubank) e,
no momento do pagamento no PDV, o sistema exiba um **QR Code PIX** e o **código
Copia e Cola** já com o **valor exato da venda**. O cliente paga pelo app do banco;
a lojista **confere manualmente o recebimento no celular** e confirma a venda no PDV.

**Não faz parte deste escopo:** integração com Asaas, Gerencianet, Mercado Pago,
webhooks ou qualquer API de conciliação automática. A baixa é **100% manual**.

---

## 2. Situação atual (o que JÁ existe e funciona)

O recurso está **em grande parte implementado**. Não recomeçar do zero.

| Camada | Arquivo | Estado |
|---|---|---|
| Gerador BR Code (EMV + CRC16) | `src/lib/pix/pix.class.ts` | ✅ funcional |
| Componentes de QR Code | `src/lib/pix/index.ts` (`payload`, `PixSVG`, `PixCanvas`) | ✅ funcional |
| Dialog de pagamento PIX | `src/components/pix-payment-dialog.tsx` | ✅ QR + Copia e Cola + Confirmar |
| Botão no PDV ("PAGAR COM PIX - F3") | `src/app/pdv/page.tsx` (`handleSimplePayment('PIX')`) | ✅ abre o dialog |
| Config da chave (tipo + valor) | `src/app/configuracoes/components/config-form.tsx` | ✅ salva em `stores.pix_key_type/pix_key_value` |
| Persistência da venda como `PIX`/`Pago` | `src/app/pdv/page.tsx` → `/api/sales` | ✅ registra a venda |

Fluxo atual: **Config PIX → PDV F3 → dialog gera BR Code com valor → cliente paga →
lojista clica "Confirmar Pagamento" → venda registrada como Paga.**

---

## 3. Problemas encontrados (o que impede estar "correto")

Diagnóstico validado por teste em `src/lib/pix/pix.class.ts` (`verifyPixKey`) e no `config-form`.

### P1 — Chave de **telefone** gera QR inválido 🔴 (bug)
`verifyPixKey` aceita telefone só no formato `+55DDDNÚMERO` (`/^\+[0-9]{12,13}$/`).
Um telefone digitado como `11999998888` (11 dígitos) casa com a regex de **CPF**
(`/^[0-9]{11}$/`) e passa como se fosse CPF — o QR embute a chave errada e o
pagamento não chega. O `config-form` **não normaliza** a chave para `+55`.
→ Hoje funcionam: **aleatória, CPF, e-mail**. **Telefone: quebrado.**

### P2 — Cidade do recebedor derivada de forma frágil 🟡
No PDV: `storeCity={config.address?.split(',')[1]?.trim() || 'Cidade'}`
(`src/app/pdv/page.tsx:461`). Se o endereço não seguir exatamente
`Rua, Cidade - UF`, a cidade sai errada ou vira o literal `"Cidade"`. O campo
**Merchant City (ID 60)** faz parte do BR Code e deve ser confiável.

### P3 — Nome do recebedor pode exceder o limite do BR Code 🟡
`pix.class.ts` corta o `merchant` em 80 caracteres, mas o Manual BR Code do BCB
limita o **campo 59 (Merchant Name) a 25 caracteres**. Nomes de loja longos podem
ser rejeitados por alguns apps de banco.

### P4 — Sem validação/normalização da chave por tipo 🟡
O `config-form` salva `pixKeyValue` **cru**. Não remove máscara de CPF/CNPJ, não
adiciona `+55` no telefone, não valida coerência entre `pixKeyType` e o valor.
Consequência: chave salva errada só é descoberta na hora da venda.

### P5 — Confirmação manual sem salvaguarda 🟢 (UX)
"Confirmar Pagamento" marca a venda como Paga imediatamente. Para conferência
manual, convém um passo explícito ("Confirmo que recebi o PIX no meu app") para
evitar baixa acidental antes de o dinheiro cair.

---

## 4. Requisitos

### Funcionais
- **RF1** — Configurar 1 chave PIX (tipo + valor) + nome do recebedor + **cidade**, nas Configurações.
- **RF2** — Validar e **normalizar** a chave conforme o tipo ao salvar (P1, P4).
- **RF3** — No PDV, ao escolher PIX, exibir **QR Code** e **Copia e Cola** com o **valor exato** da venda.
- **RF4** — Botão **Copiar código** (Pix Copia e Cola). *(já existe)*
- **RF5** — Confirmação **manual explícita** do recebimento antes de fechar a venda (P5).
- **RF6** — Se não houver chave configurada, orientar a lojista a configurar. *(já existe)*
- **RF7** — Registrar a venda com `paymentMethod = 'PIX'` e status `Pago` após confirmação. *(já existe)*

### Não-funcionais
- **RNF1** — BR Code aderente ao Manual do BCB (campo 59 ≤ 25, cidade sem acento, CRC16 correto).
- **RNF2** — Sem dependência de rede/API externa; funciona offline (QR é gerado localmente).
- **RNF3** — Chave PIX **nunca** logada em claro em erros.

---

## 5. Especificação de implementação

### 5.1 Modelo de dados — adicionar cidade do recebedor
`stores` não tem coluna de cidade. Adicionar `city`:

- **Schema** `src/lib/database/schema.ts` (tabela `stores`): `city: text('city')`.
- **Init** `scripts/init-database.js`: incluir `city` no `CREATE TABLE stores` e no seed.
- **Migração p/ bancos existentes**: `ALTER TABLE stores ADD COLUMN city TEXT;`
  (rodar uma vez; `npm run db:reset` recria do zero em dev).
- **Tipo** `StoreConfig` (`src/lib/types.ts`) e API `src/app/api/config/route.ts`
  (GET/PUT): passar a ler/gravar `city`.

### 5.2 Configurações — validação + normalização da chave
Arquivo: `src/app/configuracoes/components/config-form.tsx`

- Adicionar campo **Cidade do recebedor** (obrigatório para PIX).
- Ao submeter, normalizar `pixKeyValue` por `pixKeyType` (nova função util em `src/lib/pix/`):
  - `cpf`/`cnpj`: `replace(/\D/g,'')` (só dígitos).
  - `telefone`: só dígitos e **prefixar `+55`** → `+55DDDNÚMERO` (corrige **P1**).
  - `email`: `trim().toLowerCase()`.
  - `aleatoria`: `trim()`.
- Validar o valor **contra o tipo selecionado** (não pela heurística genérica), exibindo erro no formulário.

### 5.3 Gerador BR Code — limite do nome do recebedor
Arquivo: `src/lib/pix/pix.class.ts`

- No construtor, cortar `merchant` em **25** caracteres (não 80) para aderir ao campo 59 (corrige **P3**).
  `merchant: PIX.removeAccent(merchant, ...).substring(0, 25)`.

### 5.4 PDV — usar cidade confiável
Arquivo: `src/app/pdv/page.tsx`

- Trocar `storeCity={config.address?.split(',')[1]?.trim() || 'Cidade'}`
  por `storeCity={config.city || 'SAO PAULO'}` (usa o novo campo; corrige **P2**).

### 5.5 Dialog — confirmação manual explícita
Arquivo: `src/components/pix-payment-dialog.tsx`

- Adicionar um **checkbox** "Confirmo que recebi o pagamento no meu app do banco"
  que habilita o botão **Confirmar Pagamento** (desabilitado por padrão) — corrige **P5**.
- (Opcional) Destacar o **valor** em fonte grande e manter o QR + "Copiar código".
- (Opcional) `code` do BR Code usar o **id da venda** em vez de `VENDA-<centavos>` para rastreio.

---

## 6. Fora de escopo
- Conciliação automática / consulta de extrato via API.
- Split de pagamento, PIX parcelado, cobrança com vencimento (PIX dinâmico com PSP).
- Estorno automático.

---

## 7. Critérios de aceite (plano de teste)

1. **Config aleatória (Nubank):** salvar chave aleatória + nome + cidade → sem erro.
2. **Config telefone:** salvar `11999998888` como tipo *telefone* → persistido como `+5511999998888`.
3. **Config inválida:** e-mail no campo com tipo *CPF* → erro claro no formulário.
4. **PDV → PIX:** F3 abre dialog; QR e Copia e Cola gerados com o **valor exato**.
5. **Leitura real:** abrir o app da Nubank (ou outro banco), escanear o QR → aparece
   o **nome correto do recebedor**, **cidade** e **valor**; concluir um pagamento de teste (ex.: R$ 0,01).
6. **Confirmação manual:** "Confirmar Pagamento" só habilita após marcar o checkbox;
   ao confirmar, a venda aparece em Vendas como `PIX`/`Pago`.
7. **Sem chave:** limpar config → dialog mostra orientação para configurar.
8. `npm run typecheck` sem erros.

---

## 8. Estimativa
Trabalho majoritariamente de **correção e polimento** (a base já existe):
coluna `city` + config (validação/normalização) + ajuste de 25 chars + checkbox de
confirmação. Baixo risco, poucas horas.
