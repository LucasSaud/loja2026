

export type Category = {
  id: string;
  name: string;
  color: string;
  created_at: Date;
};

export type Product = {
  id: string;
  name: string;
  sku: string;
  stock: number;
  minStock: number;
  costPrice: number;
  salePrice: number;
  categoryId?: string;
  category?: string; // For backward compatibility
  brand: string;
  gender: 'Masculino' | 'Feminino' | 'Unissex';
  color: string;
  size: string;
  material?: string;
  supplierId?: string;
  barcode?: string;
  imageUrl?: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

// Campos fiscais para NF-e (separado do Product core)
export type ProductFiscalData = {
  ncm?: string;
  cfop?: string;
  cest?: string;
  origem?: number; // 0= Nacional, 1=Importado, etc
  icmsCst?: string;
  icmsAliquota?: number;
  pisCst?: string;
  pisAliquota?: number;
  cofinsCst?: string;
  cofinsAliquota?: number;
};

export type ProductWithFiscal = Product & ProductFiscalData;

// Store - Configurações da loja
export type Store = {
  id: string;
  name: string;
  document?: string;
  logoUrl?: string;
  phoneNumber?: string;
  email?: string;
  address?: string;
  pixKeyType?: PixKeyType;
  pixKeyValue?: string;
  createdAt: Date;
};

// Inventory Movement - Movimentações de estoque
export type InventoryMovement = {
  id: string;
  productId: string;
  type: 'Entrada' | 'Saída' | 'Ajuste';
  quantity: number;
  reason: string;
  referenceId?: string;
  createdAt: Date;
};

// Cash Flow - Fluxo de caixa
export type CashFlow = {
  id: string;
  type: 'Entrada' | 'Saída';
  category: 'Venda' | 'Pagamento' | 'Recebimento' | 'Despesa' | 'Saque' | 'Depósito';
  description: string;
  amount: number;
  referenceId?: string;
  createdAt: Date;
};

export type RecentSale = {
  id: string;
  customerName: string;
  customerEmail: string;

  items: number;
  total: number;
  status: 'Pago' | 'Pendente' | 'Cancelado';
};

export type Customer = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  cpf?: string;
  birthDate?: string;
  sex?: 'Masculino' | 'Feminino' | 'Outro';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Employee = {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  cpf?: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Supplier = {
  id: string;
  name: string;
  cnpj?: string;
  contactName?: string;
  email: string;
  phone?: string;
  address?: string;
  createdAt: string;
  updatedAt: string;
};

export type SaleItem = {
    productId: string;
    quantity: number;
    unitPrice: number;
    discount: number;
}

export type TermPaymentMethod = 'Boleto' | 'Transferencia' | 'Cheque' | 'Outro';

export type NFeData = {
    chave?: string;
    numero?: number;
    serie?: string;
    protocolo?: string;
    dataAutorizacao?: string;
    status?: string;
    urlConsulta?: string;
    xml?: string;
    danfe?: string;
};

export type Sale = {
    id: string;
    employeeId: string;
    customerId?: string;
    items: SaleItem[];
    total: number;
    paymentMethod: 'Cartão' | 'PIX' | 'Dinheiro' | 'À Vista' | 'Prazo' | 'Parcelado' | 'Indefinido';
    installments: number;
    createdAt: string;
    dueDate?: string;
    termPaymentMethod?: TermPaymentMethod;
    status: 'Pago' | 'Pendente' | 'Cancelado';
    customerCPF?: string;
    cardNumber?: string;
    nfeData?: NFeData;
};

// Tipos de negócio que extendem o Sale core
export type SaleWithItems = Sale & {
    items: SaleItem[];
};

export type SaleWithBusiness = SaleWithItems & {
    // employee?: Employee; // Complementado quando necessário
    // customer?: Customer; // Complementado quando necessário
    dueDate?: Date;
    termPaymentMethod?: TermPaymentMethod;
    installments?: number;
    customerCPF?: string;
    cardNumber?: string;
    nfeData?: NFeData;
};

export type PixKeyType = 'email' | 'cpf' | 'cnpj' | 'telefone' | 'aleatoria';

export type StoreConfig = {
  storeName: string;
  cnpj?: string;
  address?: string;
  city?: string;
  phone?: string;
  pixKeyType?: PixKeyType;
  pixKeyValue?: string;
};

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
