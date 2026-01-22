'use server';

import { initializeDatabase } from '@/lib/database/sqlite';
import { getProductsRepository } from '@/lib/repositories/products.repository';
import { categoriesRepository } from '@/lib/repositories/categories.repository';
import { getCustomersRepository } from '@/lib/repositories/customers.repository';
import { getSuppliersRepository } from '@/lib/repositories/suppliers.repository';
import { getSalesRepository } from '@/lib/repositories/sales.repository';
import { LegacyDataMapper } from './legacy.mapper';
import type { Product, Customer, Supplier, Sale } from '@/lib/types';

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

// Server action para executar migração
export async function runMigration(): Promise<MigrationResult> {
  const startTime = Date.now();
  
  try {
    // Extrair dados mock do arquivo data.tsx
    const mockData = require('@/lib/data');
    
    if (!mockData.mockProducts) {
      throw new Error('Nenhum dado encontrado para migrar');
    }

    // Inicializar database
    await initializeDatabase();
    
    const results = {
      categories: 0,
      suppliers: 0,
      products: 0,
      customers: 0,
      sales: 0
    };

    // Migrar categorias
    const categoryData = LegacyDataMapper.extractCategories(mockData.mockProducts);
    const categoryMap = new Map<string, string>();
    
    for (const category of categoryData) {
      try {
        const createdCategory = await categoriesRepository.create(category as any);
        categoryMap.set(category.name, createdCategory.id);
        results.categories++;
      } catch (error) {
        console.error(`Falha ao criar categoria ${category.name}:`, error);
      }
    }
    
    // Migrar fornecedores
    for (const supplier of mockData.mockSuppliers) {
      try {
        const supplierData = LegacyDataMapper.mapSuppliers([supplier])[0];
        await getSuppliersRepository().create(supplierData as any);
        results.suppliers++;
      } catch (error) {
        console.error(`Falha ao migrar fornecedor ${supplier.name}:`, error);
      }
    }
    
    // Migrar produtos
    const productMap = new Map<string, string>();
    for (let i = 0; i < mockData.mockProducts.length; i++) {
      const productData = LegacyDataMapper.mapProducts(mockData.mockProducts, categoryMap)[i];
      const legacyProduct = mockData.mockProducts[i];
      
      try {
        const createdProduct = await getProductsRepository().create(productData as any);
        productMap.set(legacyProduct.id, createdProduct.id);
        results.products++;
      } catch (error) {
        console.error(`Falha ao migrar produto ${productData.name}:`, error);
      }
    }
    
    // Migrar clientes
    for (const customerData of LegacyDataMapper.mapCustomers(mockData.mockCustomers)) {
      try {
        const createdCustomer = await getCustomersRepository().create(customerData as any);
        results.customers++;
      } catch (error) {
        console.error(`Falha ao migrar cliente ${customerData.name}:`, error);
      }
    }
    
    // Migrar vendas
    for (const sale of mockData.mockSales) {
      try {
        const [saleData] = await LegacyDataMapper.mapSales([sale], new Map(), productMap);
        const itemsData = LegacyDataMapper.mapSaleItems([sale], new Map([[sale.id, 'temp-id']]), productMap);
        
        await getSalesRepository().create(saleData as any);
        results.sales++;
      } catch (error) {
        console.error(`Falha ao migrar venda ${sale.id}:`, error);
      }
    }
    
    const duration = Date.now() - startTime;
    
    return {
      success: true,
      migrated: results,
      errors: [],
      warnings: [],
      duration
    };

  } catch (error) {
    return {
      success: false,
      migrated: { products: 0, customers: 0, suppliers: 0, sales: 0, categories: 0 },
      errors: [`Erro na migração: ${error}`],
      warnings: [],
      duration: Date.now() - startTime
    };
  }
}

// Server action para verificar se dados existem
export async function checkDataExists(): Promise<boolean> {
  try {
    await initializeDatabase();
    const productsCount = await getProductsRepository().count();
    return productsCount > 0;
  } catch {
    return false;
  }
}