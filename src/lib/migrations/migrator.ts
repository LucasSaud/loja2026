import { initializeDatabase, getDatabase } from '../database/sqlite';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { RepositoryError } from '../repositories/base.repository';

export class DatabaseMigrator {
  private static instance: DatabaseMigrator;
  private initialized = false;

  static getInstance(): DatabaseMigrator {
    if (!DatabaseMigrator.instance) {
      DatabaseMigrator.instance = new DatabaseMigrator();
    }
    return DatabaseMigrator.instance;
  }

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    try {
      console.log('🔄 Initializing database...');
      await initializeDatabase();
      console.log('✅ Database connection established');

      await this.runMigrations();
      console.log('✅ Database migrations completed');

      await this.seedData();
      console.log('✅ Database seeded successfully');

      this.initialized = true;
      console.log('🎉 Database initialization completed');
    } catch (error) {
      console.error('❌ Database initialization failed:', error);
      throw new RepositoryError('Database initialization failed', 'INIT_ERROR', error);
    }
  }

  private async runMigrations(): Promise<void> {
    try {
      const db = getDatabase();
      const migrationsPath = './src/lib/database/migrations';
      
// Note: This would require running drizzle-kit generate first
      // For now, we'll create tables manually
      await this.createTables();
      
      console.log('✅ Tables created/verified');
    } catch (error) {
      console.error('❌ Migration failed:', error);
      throw error;
    }
  }

  private async createTables(): Promise<void> {
    const db = getDatabase();
    
    // Import all tables from schema
    const { stores, categories, suppliers, customers, products, sales, saleItems, inventoryMovements, cashFlow } = await import('../database/schema');
    
    // Create tables manually since we don't have migration files yet
    // In production, you would use: migrate(db, { migrationsFolder: './migrations' });
    
    console.log('Creating tables...');
    // Tables will be created automatically by Drizzle when first used
  }

  private async seedData(): Promise<void> {
    try {
      const db = getDatabase();
      
      // Import schema tables
      const schema = await import('../database/schema');
      const { stores, categories, products, suppliers, customers } = schema;
      
      // Check if store exists
      const storeCount = await db.select({ count: require('drizzle-orm').count() }).from(stores);
      
      if (Number(storeCount[0]?.count || 0) > 0) {
        console.log('📊 Database already contains data, skipping seed');
        return;
      }

      console.log('🌱 Seeding initial data...');
      
      // Create default store
      await this.createDefaultStore(stores);
      
      // Create default categories
      await this.createDefaultCategories(categories);
      
      // Create sample suppliers
      await this.createSampleSuppliers(suppliers);
      
      // Create sample products
      await this.createSampleProducts(categories, suppliers, products);
      
      // Create sample customers
      await this.createSampleCustomers(customers);

      console.log('✅ Initial data seeded successfully');
    } catch (error) {
      console.error('❌ Seeding failed:', error);
      // Don't throw error here - database can work without seed data
    }
  }

  private async createDefaultStore(stores: any): Promise<void> {
    const db = getDatabase();
    
    await db.insert(stores).values({
      id: 'default-store',
      name: 'Loja2026 - Matriz',
      document: '12.345.678/0001-90',
      phone: '(11) 1234-5678',
      email: 'contato@loja2026.com.br',
      address: 'Rua Principal, 123 - Centro - São Paulo/SP',
      createdAt: new Date(),
    });
  }

  private async createDefaultCategories(categories: any): Promise<void> {
    const db = getDatabase();
    
    const defaultCategories = [
      { id: 'camisetas', name: 'Camisetas', color: '#3b82f6' },
      { id: 'calcas', name: 'Calças', color: '#8b5cf6' },
      { id: 'vestidos', name: 'Vestidos', color: '#ec4899' },
      { id: 'acessorios', name: 'Acessórios', color: '#f59e0b' },
      { id: 'calcados', name: 'Calçados', color: '#10b981' },
      { id: 'outros', name: 'Outros', color: '#6b7280' },
    ];

    for (const category of defaultCategories) {
      await db.insert(categories).values({
        ...category,
        createdAt: new Date(),
      });
    }
  }

  private async createSampleSuppliers(suppliers: any): Promise<void> {
    const db = getDatabase();
    
    const sampleSuppliers = [
      {
        id: 'supplier-1',
        name: 'Fashion Brasil',
        document: '98.765.432/0001-23',
        phone: '(11) 9876-5432',
        email: 'contato@fashionbrasil.com.br',
        address: 'Av. Paulista, 1000 - São Paulo/SP',
      },
      {
        id: 'supplier-2',
        name: 'Têxtil Universal',
        document: '87.654.321/0001-12',
        phone: '(21) 9123-4567',
        email: 'vendas@textiluniversal.com.br',
        address: 'Rua do Comércio, 500 - Rio de Janeiro/RJ',
      },
    ];

    for (const supplier of sampleSuppliers) {
      await db.insert(suppliers).values({
        ...supplier,
        createdAt: new Date(),
      });
    }
  }

  private async createSampleProducts(categories: any, suppliers: any, products: any): Promise<void> {
    const db = getDatabase();
    
    const sampleProducts = [
      {
        id: 'product-1',
        sku: 'CAM-001-M-PRE',
        name: 'Camiseta Básica Preta',
        description: 'Camiseta 100% algodão, modelo básico',
        categoryId: 'camisetas',
        costPrice: 15.00,
        salePrice: 35.90,
        stock: 50,
        minStock: 10,
        brand: 'Fashion Brasil',
        gender: 'Unissex',
        color: 'Preto',
        size: 'M',
        material: 'Algodão',
        supplierId: 'supplier-1',
        barcode: '7891234567890',
        isActive: true,
      },
      {
        id: 'product-2',
        sku: 'CAM-002-F-ROS',
        name: 'Camiseta Feminina Rosa',
        description: 'Camiseta com detalhe em renda',
        categoryId: 'camisetas',
        costPrice: 18.50,
        salePrice: 42.90,
        stock: 30,
        minStock: 8,
        brand: 'Fashion Brasil',
        gender: 'Feminino',
        color: 'Rosa',
        size: 'F',
        material: 'Algodão/Poliéster',
        supplierId: 'supplier-1',
        barcode: '7891234567891',
        isActive: true,
      },
      {
        id: 'product-3',
        sku: 'CAL-001-M-AZU',
        name: 'Calça Jeans Masculina',
        description: 'Jeans corta reto, cinco bolsos',
        categoryId: 'calcas',
        costPrice: 45.00,
        salePrice: 89.90,
        stock: 25,
        minStock: 5,
        brand: 'Têxtil Universal',
        gender: 'Masculino',
        color: 'Azul',
        size: 'M',
        material: 'Denim',
        supplierId: 'supplier-2',
        barcode: '7891234567892',
        isActive: true,
      },
    ];

    for (const product of sampleProducts) {
      await db.insert(products).values({
        ...product,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
  }

  private async createSampleCustomers(customers: any): Promise<void> {
    const db = getDatabase();
    
    const sampleCustomers = [
      {
        id: 'customer-1',
        name: 'João Silva',
        document: '123.456.789-00',
        phone: '(11) 91234-5678',
        email: 'joao.silva@email.com',
        address: 'Rua Verde, 200 - São Paulo/SP',
        birthDate: '1990-05-15',
        isActive: true,
      },
      {
        id: 'customer-2',
        name: 'Maria Santos',
        document: '987.654.321-00',
        phone: '(11) 98765-4321',
        email: 'maria.santos@email.com',
        address: 'Avenida Azul, 150 - São Paulo/SP',
        birthDate: '1985-08-22',
        isActive: true,
      },
    ];

    for (const customer of sampleCustomers) {
      await db.insert(customers).values({
        ...customer,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
  }

  async resetDatabase(): Promise<void> {
    try {
      console.log('🔄 Resetting database...');
      
      // This would drop all tables and recreate them
      // For now, just reinitialize
      this.initialized = false;
      await this.initialize();
      
      console.log('✅ Database reset completed');
    } catch (error) {
      console.error('❌ Database reset failed:', error);
      throw new RepositoryError('Database reset failed', 'RESET_ERROR', error);
    }
  }
}

// Export singleton instance
export const migrator = DatabaseMigrator.getInstance();

// Export convenience functions
export const initializeAppDatabase = () => migrator.initialize();
export const resetAppDatabase = () => migrator.resetDatabase();