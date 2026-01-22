import type { Product, Customer, Supplier, Sale } from '../types';

// Static Mock Data for migration
export const mockProducts: Product[] = [
    { id: '1', name: 'Camiseta Básica Branca', sku: 'SKU-58391', stock: 120, purchasePrice: 25.00, salePrice: 49.90, category: 'Camisetas', size: 'M', color: 'Branca', gender: 'Unissex', supplierId: '1', description: 'Camiseta de algodão pima, perfeita para o dia a dia.' },
    { id: '2', name: 'Calça Jeans Slim Fit', sku: 'SKU-38192', stock: 75, purchasePrice: 70.00, salePrice: 149.90, category: 'Calças', size: '42', color: 'Azul Escuro', gender: 'Masculino', supplierId: '2', description: 'Calça jeans com elastano, modelo slim fit que se ajusta ao corpo.' },
    { id: '3', name: 'Vestido Floral Midi', sku: 'SKU-83191', stock: 50, purchasePrice: 90.00, salePrice: 199.90, category: 'Vestidos', size: 'M', color: 'Estampado', gender: 'Feminino', supplierId: '1', description: 'Vestido midi com estampa floral, tecido leve e fluído.' },
    { id: '4', name: 'Jaqueta de Couro PU', sku: 'SKU-10382', stock: 30, purchasePrice: 150.00, salePrice: 299.90, category: 'Jaquetas', size: 'G', color: 'Preta', gender: 'Unissex', description: 'Jaqueta estilo motociclista em couro sintético de alta qualidade.' },
    { id: '5', name: 'Tênis Casual Branco', sku: 'SKU-49122', stock: 80, purchasePrice: 80.00, salePrice: 179.90, category: 'Calçados', size: '40', color: 'Branco', gender: 'Unissex', description: 'Tênis casual versátil, combina com qualquer look.' },
    { id: '6', name: 'Bolsa Tote Caramelo', sku: 'SKU-51923', stock: 40, purchasePrice: 110.00, salePrice: 249.90, category: 'Acessórios', size: 'Único', color: 'Caramelo', gender: 'Feminino', description: 'Bolsa grande em material sintético, ideal para trabalho e lazer.' },
    { id: '7', name: 'Camisa Social Slim', sku: 'SKU-93811', stock: 60, purchasePrice: 65.00, salePrice: 129.90, category: 'Camisas', size: 'M', color: 'Azul Claro', gender: 'Masculino', description: 'Camisa social de algodão, modelagem slim para um caimento perfeito.' },
    { id: '8', name: 'Saia Plissada Rosé', sku: 'SKU-10392', stock: 45, purchasePrice: 50.00, salePrice: 119.90, category: 'Saias', size: 'P', color: 'Rosé', gender: 'Feminino', description: 'Saia midi plissada em tecido acetinado, cor da estação.' },
    { id: '9', name: 'Moletom com Capuz Cinza', sku: 'SKU-49120', stock: 90, purchasePrice: 85.00, salePrice: 179.90, category: 'Moletons', size: 'G', color: 'Cinza Mescla', gender: 'Unissex', description: 'Moletom flanelado com capuz e bolso canguru.' },
    { id: '10', name: 'Óculos de Sol Aviador', sku: 'SKU-18291', stock: 100, purchasePrice: 40.00, salePrice: 99.90, category: 'Acessórios', size: 'Único', color: 'Dourado', gender: 'Unissex', description: 'Clássico modelo aviador com lentes escuras e armação dourada.' },
];

export const mockCustomers: Customer[] = [
  { id: '1', firstName: 'João', lastName: 'Silva', email: 'joao.silva@email.com', phoneNumber: '11999998888', address: 'Rua A, 123, São Paulo - SP', cpf: '12345678909', birthDate: '1990-05-15', sex: 'Masculino', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: '2', firstName: 'Maria', lastName: 'Santos', email: 'maria.santos@email.com', phoneNumber: '21988887777', address: 'Av B, 456, Rio de Janeiro - RJ', cpf: '98765432100', birthDate: '1985-10-20', sex: 'Feminino', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'default', firstName: 'Consumidor', lastName: 'Final', email: 'consumidor@final.com', phoneNumber: '', address: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
];

export const mockSuppliers: Supplier[] = [
    { id: '1', name: 'Distribuidora Têxtil Brasil', cnpj: '12.345.678/0001-00', contactName: 'Ricardo Almeida', email: 'contato@distribuidorabrasil.com', phoneNumber: '1122334455', address: 'Rua dos Fornecedores, 100, São Paulo - SP', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: '2', name: 'Jeans & Co.', cnpj: '98.765.432/0001-11', contactName: 'Sofia Costa', email: 'vendas@jeansco.com', phoneNumber: '4133445566', address: 'Avenida Industrial, 200, Curitiba - PR', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

export const mockSales: Sale[] = [
    { id: '1', employeeId: '1', customerId: '1', items: [{ productId: '1', quantity: 2, unitPrice: 49.90, discount: 0 }], total: 99.80, paymentMethod: 'Cartão', installments: 1, date: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(), status: 'Pago' },
    { id: '2', employeeId: '2', customerId: '2', items: [{ productId: '2', quantity: 1, unitPrice: 149.90, discount: 10 }], total: 139.90, paymentMethod: 'PIX', installments: 1, date: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString(), status: 'Pago' },
    { id: '3', employeeId: '1', customerId: '2', items: [{ productId: '3', quantity: 1, unitPrice: 199.90, discount: 0 }], total: 199.90, paymentMethod: 'Prazo', installments: 1, date: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(), status: 'Pendente', dueDate: new Date(new Date().setDate(new Date().getDate() + 25)).toISOString(), termPaymentMethod: 'Boleto' },
];