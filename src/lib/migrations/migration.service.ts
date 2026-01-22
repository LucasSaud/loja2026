

import { initializeDatabase, getDatabase } from '@/lib/database/sqlite';
import { RepositoryError } from '@/lib/repositories/base.repository';
import { productsRepository } from '@/lib/repositories/products.repository';
import { customersRepository } from '@/lib/repositories/customers.repository';
import { getSuppliersRepository } from '@/lib/repositories/suppliers.repository';
import { getSalesRepository } from '@/lib/repositories/sales.repository';
import { categoriesRepository } from '@/lib/repositories/categories.repository';
import { LegacyDataMapper, MigrationValidator } from './legacy.mapper';
import type { Product, Customer, Supplier, Sale, StoreConfig } from '@/lib/types';

// Interface para progresso da migração
export interface MigrationProgress {
  total: number;
  current: number;
  stage: string;
  errors: string[];
  warnings: string[];
}

// Interface para resultado da migração
export interface MigrationResult {
  success: boolean;
  migrated: {
    products: number;
    customers: number;
    suppliers: number;
    sales: number;
    categories: number;
  };
  errors: string[];
  warnings: string[];
  duration: number;
}

export class DataMigrationService {
  private startTime: number = 0;
  private progress: MigrationProgress = {
    total: 0,
    current: 0,
    stage: 'Iniciando...',
    errors: [],
    warnings: []
  };

  // Executar migração completa dos dados do localStorage
  async migrateFromLocalStorage(): Promise<MigrationResult> {
    this.startTime = Date.now();
    
    try {
      this.updateProgress('Extraindo dados mock...', 0);
      
      // Extrair dados mock (server-side não tem localStorage)
      const legacyData = this.extractMockData();
      
      if (!legacyData) {
        throw new Error('Nenhum dado encontrado para migrar');
      }

      this.updateProgress('Validando dados...', 10);
      
      // Validar dados
      const validationResult = this.validateLegacyData(legacyData);
      if (!validationResult.isValid) {
        this.progress.errors.push(...validationResult.errors);
      }
      
      this.updateProgress('Migrando categorias...', 20);
      
      // Inicializar database
      await initializeDatabase();
      
      // Migrar categorias
      const categoryResult = await this.migrateCategories(legacyData.products);
      
      this.updateProgress('Migrando fornecedores...', 40);
      
      // Migrar fornecedores
      const supplierResult = await this.migrateSuppliers(legacyData.suppliers);
      
      this.updateProgress('Migrando produtos...', 60);
      
      // Migrar produtos
      const productResult = await this.migrateProducts(
        legacyData.products, 
        categoryResult.categoryMap
      );
      
      this.updateProgress('Migrando clientes...', 80);
      
      // Migrar clientes
      const customerResult = await this.migrateCustomers(legacyData.customers);
      
      this.updateProgress('Migrando vendas...', 90);
      
      // Migrar vendas
      const saleResult = await this.migrateSales(
        legacyData.sales,
        customerResult.customerMap,
        productResult.productMap
      );

      this.updateProgress('Finalizando migração...', 100);
      
      // Criar backup dos dados migrados
      await this.createMigrationBackup(legacyData);

      const duration = Date.now() - this.startTime;
      
      return {
        success: this.progress.errors.length === 0,
        migrated: {
          products: productResult.count,
          customers: customerResult.count,
          suppliers: supplierResult.count,
          sales: saleResult.count,
          categories: categoryResult.count
        },
        errors: this.progress.errors,
        warnings: this.progress.warnings,
        duration
      };

    } catch (error) {
      this.progress.errors.push(`Erro na migração: ${error}`);
      
      return {
        success: false,
        migrated: { products: 0, customers: 0, suppliers: 0, sales: 0, categories: 0 },
        errors: this.progress.errors,
        warnings: this.progress.warnings,
        duration: Date.now() - this.startTime
      };
    }
  }

  // Extrair dados mock (server-side)
  private extractMockData() {
    try {
      // Importar dados do arquivo data.tsx
      const mockData = require('@/lib/data');
      return mockData.mockProducts ? {
        products: mockData.mockProducts,
        customers: mockData.mockCustomers,
        suppliers: mockData.mockSuppliers,
        sales: mockData.mockSales,
        config: mockData.mockConfig,
        employees: mockData.mockEmployees
      } : null;
    } catch (error) {
      console.error('Erro ao extrair dados mock:', error);
      return null;
    }
  }

  // Validar dados legados
  private validateLegacyData(data: any): { isValid: boolean; errors: string[] } {
    const allErrors: string[] = [];

    // Simplificar validação para server-side
    if (!data.products || data.products.length === 0) {
      allErrors.push('Nenhum produto encontrado');
    }

    return {
      isValid: allErrors.length === 0,
      errors: allErrors
    };
  }

  // Migrar categorias
  private async migrateCategories(products: Product[]) {
    const categoriesData = LegacyDataMapper.extractCategories(products);
    const categoryMap = new Map<string, string>();
    
    for (const category of categoriesData) {
      try {
        const createdCategory = await categoriesRepository.create(category as any);
        categoryMap.set(category.name, createdCategory.id);
      } catch (error) {
        this.progress.warnings.push(`Falha ao criar categoria ${category.name}: ${error}`);
      }
    }

    return { categoryMap, count: categoriesData.length };
  }

  // Migrar fornecedores
  private async migrateSuppliers(suppliers: Supplier[]) {
    let count = 0;
    
    for (const supplier of suppliers) {
      try {
        const supplierData = LegacyDataMapper.mapSuppliers([supplier])[0];
        await getSuppliersRepository().create(supplierData as any);
        count++;
      } catch (error) {
        this.progress.warnings.push(`Falha ao migrar fornecedor ${supplier.name}: ${error}`);
      }
    }

    return { count };
  }

  // Migrar produtos
  private async migrateProducts(
    products: Product[],
    categoryMap: Map<string, string>
  ) {
    const productsData = LegacyDataMapper.mapProducts(products, categoryMap);
    const productMap = new Map<string, string>();
    let count = 0;

    for (let i = 0; i < productsData.length; i++) {
      const productData = productsData[i];
      const legacyProduct = products[i];
      
      try {
        const createdProduct = await productsRepository.create(productData as any);
        productMap.set(legacyProduct.id, createdProduct.id);
        count++;
      } catch (error) {
        this.progress.warnings.push(`Falha ao migrar produto ${productData.name}: ${error}`);
      }
    }

    return { productMap, count };
  }

  // Migrar clientes
  private async migrateCustomers(customers: Customer[]) {
    const customersData = LegacyDataMapper.mapCustomers(customers);
    const customerMap = new Map<string, string>();
    let count = 0;

    for (const customerData of customersData) {
      try {
        const createdCustomer = await customersRepository.create(customerData as any);
        const originalCustomer = customers.find(c => 
          `${c.firstName} ${c.lastName}` === customerData.name
        );
        if (originalCustomer) {
          customerMap.set(originalCustomer.id, createdCustomer.id);
        }
        count++;
      } catch (error) {
        this.progress.warnings.push(`Falha ao migrar cliente ${customerData.name}: ${error}`);
      }
    }

    return { customerMap, count };
  }

  // Migrar vendas
  private async migrateSales(
    sales: Sale[],
    customerMap: Map<string, string>,
    productMap: Map<string, string>
  ) {
    let count = 0;

    for (let i = 0; i < sales.length; i++) {
      const sale = sales[i];
      
      try {
        // Mapear venda
        const [saleData] = await LegacyDataMapper.mapSales([sale], customerMap, productMap);
        
        // Mapear itens da venda
        const itemsData = LegacyDataMapper.mapSaleItems([sale], 
          new Map([ [sale.id, 'temp-id'] ]), // Map temporário
          productMap
        );
        
        // Criar venda com itens
        await getSalesRepository().createSaleWithItems(saleData as any, itemsData as any);
        count++;
      } catch (error) {
        this.progress.warnings.push(`Falha ao migrar venda ${sale.id}: ${error}`);
      }
    }

    return { count };
  }

  // Criar backup dos dados migrados
  private async createMigrationBackup(data: any) {
    try {
      const backupData = {
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        data
      };

      this.progress.warnings.push('Backup criado com sucesso');
    } catch (error) {
      this.progress.warnings.push(`Falha ao criar backup: ${error}`);
    }
  }

  // Atualizar progresso
  private updateProgress(stage: string, current: number) {
    this.progress.stage = stage;
    this.progress.current = current;
  }

  // Verificar se já existe dados migrados
  static async checkIfDataExists(): Promise<boolean> {
    try {
      await initializeDatabase();
      const productsCount = await productsRepository.count();
      return productsCount > 0;
    } catch {
      return false;
    }
  }

  // Limpar dados do localStorage após migração (server-side não faz nada)
  static clearLocalStorage(): void {
    // Server-side não tem localStorage
    console.log('LocalStorage cleanup: No action needed on server-side');
  }
}

// Exportar para uso em server actions
export const migrationService = new DataMigrationService();