import type { Product, Customer, Employee, Supplier, Sale, StoreConfig, SaleItem as LegacySaleItem } from '../types';
import { products, customers, stores, suppliers, sales, saleItems, categories } from '../database/schema';

// Tipos do schema (vão ser inferidos das tabelas)
type DBProduct = typeof products.$inferInsert;
type DBCustomer = typeof customers.$inferInsert;
type DBStore = typeof stores.$inferInsert;
type DBSupplier = typeof suppliers.$inferInsert;
type DBSale = typeof sales.$inferInsert;
type DBSaleItem = typeof saleItems.$inferInsert;
type DBCategory = typeof categories.$inferInsert;

// Mapper para transformar dados do formato antigo para o novo
export class LegacyDataMapper {
  
  // Mapear categorias únicas dos produtos
  static extractCategories(products: Product[]): Omit<DBCategory, 'id' | 'createdAt'>[] {
    const categoryMap = new Map<string, { name: string; color: string }>();
    
    products.forEach(product => {
      if (!categoryMap.has(product.category)) {
        categoryMap.set(product.category, {
          name: product.category,
          color: this.getCategoryColor(product.category)
        });
      }
    });

    return Array.from(categoryMap.values());
  }

  // Mapear produtos do formato antigo para o novo
  static mapProducts(
    products: Product[], 
    categoryMap: Map<string, string>
  ): Omit<DBProduct, 'id' | 'createdAt' | 'updatedAt'>[] {
    return products.map(product => ({
      sku: product.sku,
      name: product.name,
      description: product.description || `Produto: ${product.name}`,
      categoryId: categoryMap.get(product.category) || 'outros',
      costPrice: product.purchasePrice,
      salePrice: product.salePrice,
      stock: product.stock,
      minStock: this.calculateMinStock(product.stock),
      brand: this.extractBrand(product.name),
      gender: product.gender,
      color: product.color,
      size: product.size,
      material: this.inferMaterial(product.name, product.category) || undefined,
      supplierId: product.supplierId || undefined,
      barcode: this.generateBarcode(product.sku),
      imageUrl: undefined,
      isActive: true,
    }));
  }

  // Mapear clientes do formato antigo para o novo
  static mapCustomers(customers: Customer[]): Omit<DBCustomer, 'id' | 'createdAt' | 'updatedAt'>[] {
    return customers.map(customer => ({
      name: `${customer.firstName} ${customer.lastName}`.trim(),
      document: customer.cpf || undefined,
      phone: customer.phoneNumber || undefined,
      email: customer.email,
      address: customer.address || undefined,
      birthDate: customer.birthDate || undefined,
      isActive: true,
    }));
  }

  // Mapear fornecedores do formato antigo para o novo
  static mapSuppliers(suppliers: Supplier[]): Omit<DBSupplier, 'id' | 'createdAt' | 'updatedAt'>[] {
    return suppliers.map(supplier => ({
      name: supplier.name,
      document: supplier.cnpj || undefined,
      phone: supplier.phoneNumber || undefined,
      email: supplier.email,
      address: supplier.address || undefined,
    }));
  }

  // Mapear loja do formato antigo para o novo
  static mapStore(config: StoreConfig): Omit<DBStore, 'id' | 'createdAt'> {
    return {
      name: config.storeName || 'Loja2026',
      document: config.cnpj || undefined,
      logoUrl: undefined,
      phone: config.phone || undefined,
      email: undefined,
      address: config.address || undefined,
    };
  }

  // Mapear vendas do formato antigo para o novo
  static async mapSales(
    sales: Sale[],
    customerMap: Map<string, string>,
    productMap: Map<string, string>
  ): Promise<Omit<DBSale, 'id' | 'createdAt' | 'updatedAt'>[]> {
    return sales.map(sale => ({
      customerId: sale.customerId ? customerMap.get(sale.customerId) || undefined : undefined,
      status: sale.status as 'Pago' | 'Pendente' | 'Cancelado',
      paymentMethod: this.mapPaymentMethod(sale.paymentMethod),
      subtotal: sale.total,
      discount: this.calculateTotalDiscount(sale.items),
      total: sale.total,
      paidAmount: sale.status === 'Pago' ? sale.total : 0,
      changeAmount: 0,
      observations: '', // Não existe no formato antigo
    }));
  }

  // Mapear itens das vendas
  static mapSaleItems(
    sales: Sale[],
    saleMap: Map<string, string>,
    productMap: Map<string, string>
  ): Omit<DBSaleItem, 'id' | 'createdAt'>[] {
    const items: Omit<DBSaleItem, 'id' | 'createdAt'>[] = [];
    
    sales.forEach((sale, index) => {
      const saleId = saleMap.get(sale.id);
      if (!saleId) return;

      sale.items.forEach(item => {
        const productId = productMap.get(item.productId);
        if (!productId) return;

        items.push({
          saleId,
          productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.unitPrice * item.quantity,
          discount: item.discount || 0,
          total: (item.unitPrice * item.quantity) - (item.discount || 0),
        });
      });
    });

    return items;
  }

  // Helper methods
  private static getCategoryColor(category: string): string {
    const colorMap: Record<string, string> = {
      'Camisetas': '#3b82f6',
      'Calças': '#8b5cf6', 
      'Vestidos': '#ec4899',
      'Acessórios': '#f59e0b',
      'Calçados': '#10b981',
      'Blusas': '#06b6d4',
      'Moletons': '#6366f1',
      'Jaquetas': '#84cc16',
      'Saias': '#f97316',
      'Shorts': '#eab308',
      'Pijamas': '#a855f7',
      'Lingerie': '#ec4899',
      'Macacões': '#14b8a6',
      'Blazers': '#64748b',
      'Camisas': '#0891b2',
      'Malhas': '#059669',
      'Fitness': '#dc2626',
      'Moda Praia': '#7c3aed',
      'Coletes': '#0ea5e9',
      'Casacos': '#166534',
    };
    
    return colorMap[category] || '#6b7280';
  }

  private static calculateMinStock(stock: number): number {
    if (stock >= 100) return 15;
    if (stock >= 50) return 10;
    if (stock >= 20) return 5;
    return 3;
  }

  private static extractBrand(productName: string): string {
    const brands = ['Nike', 'Adidas', 'Puma', 'Tommy', 'Levi\'s', 'Calvin', 'Gap', 'Zara'];
    
    for (const brand of brands) {
      if (productName.toLowerCase().includes(brand.toLowerCase())) {
        return brand;
      }
    }
    
    return 'Genérico';
  }

  private static inferMaterial(productName: string, category: string): string | null {
    const materials = {
      'Algodão': ['algodão', 'cotton'],
      'Jeans': ['jeans', 'jean'],
      'Poliéster': ['poliéster', 'polyester'],
      'Lã': ['lã', 'lã', 'wool'],
      'Seda': ['seda', 'silk'],
      'Couro': ['couro', 'couro', 'leather'],
      'Linho': ['linho', 'linen'],
      'Viscose': ['viscose'],
      'Cetim': ['cetim', 'satin'],
      'Nylon': ['nylon', 'náilon'],
    };

    const searchLower = (productName + ' ' + category).toLowerCase();
    
    for (const [material, keywords] of Object.entries(materials)) {
      if (keywords.some(keyword => searchLower.includes(keyword))) {
        return material;
      }
    }
    
    return null;
  }

  private static generateBarcode(sku: string): string {
    // Gera um código de barras baseado no SKU
    const hash = sku.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return '789' + String(hash).padStart(9, '0').slice(0, 9);
  }

  private static mapPaymentMethod(method: string): 'Dinheiro' | 'Cartão' | 'PIX' | 'Transferência' | 'Fiado' {
    const methodMap: Record<string, 'Dinheiro' | 'Cartão' | 'PIX' | 'Transferência' | 'Fiado'> = {
      'Cartão': 'Cartão',
      'PIX': 'PIX',
      'Dinheiro': 'Dinheiro',
      'À Vista': 'Dinheiro',
      'Prazo': 'Fiado',
      'Parcelado': 'Cartão',
      'Indefinido': 'Dinheiro',
    };
    
    return methodMap[method] || 'Dinheiro';
  }

  private static calculateTotalDiscount(items: any[]): number {
    return items.reduce((total, item) => total + (item.discount || 0), 0);
  }
}

// Validador de dados durante a migração
export class MigrationValidator {
  
  static validateProduct(product: Product): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!product.name || product.name.trim().length < 2) {
      errors.push('Nome do produto inválido');
    }
    
    if (!product.sku || product.sku.trim().length < 3) {
      errors.push('SKU do produto inválido');
    }
    
    if (product.stock < 0) {
      errors.push('Estoque não pode ser negativo');
    }
    
    if (product.purchasePrice < 0 || product.salePrice < 0) {
      errors.push('Preços não podem ser negativos');
    }
    
    if (product.salePrice <= product.purchasePrice) {
      errors.push('Preço de venda deve ser maior que o preço de compra');
    }
    
    if (!product.category || product.category.trim().length < 2) {
      errors.push('Categoria do produto inválida');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateCustomer(customer: Customer): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!customer.firstName || customer.firstName.trim().length < 2) {
      errors.push('Nome do cliente inválido');
    }
    
    if (!customer.lastName || customer.lastName.trim().length < 2) {
      errors.push('Sobrenome do cliente inválido');
    }
    
    if (customer.cpf && !this.isValidCPF(customer.cpf)) {
      errors.push('CPF do cliente inválido');
    }
    
    if (customer.email && !this.isValidEmail(customer.email)) {
      errors.push('Email do cliente inválido');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateSupplier(supplier: Supplier): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!supplier.name || supplier.name.trim().length < 2) {
      errors.push('Nome do fornecedor inválido');
    }
    
    if (supplier.cnpj && !this.isValidCNPJ(supplier.cnpj)) {
      errors.push('CNPJ do fornecedor inválido');
    }
    
    if (supplier.email && !this.isValidEmail(supplier.email)) {
      errors.push('Email do fornecedor inválido');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateSale(sale: Sale): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!sale.items || sale.items.length === 0) {
      errors.push('Venda deve ter pelo menos um item');
    }
    
    if (sale.total <= 0) {
      errors.push('Total da venda deve ser positivo');
    }
    
    if (!sale.paymentMethod) {
      errors.push('Método de pagamento é obrigatório');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Helper validation methods
  private static isValidCPF(cpf: string): boolean {
    // Simplified CPF validation
    const cleanCPF = cpf.replace(/\D/g, '');
    return cleanCPF.length === 11 && !/^(\d)\1{10}$/.test(cleanCPF);
  }

  private static isValidCNPJ(cnpj: string): boolean {
    // Simplified CNPJ validation
    const cleanCNPJ = cnpj.replace(/\D/g, '');
    return cleanCNPJ.length === 14 && !/^(\d)\1{13}$/.test(cleanCNPJ);
  }

  private static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}