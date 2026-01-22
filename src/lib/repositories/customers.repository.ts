import { BaseSQLiteRepository } from './sqlite.repository';
import { RepositoryError, NotFoundError, BaseEntity } from './base.repository';
import { customers } from '../database/schema';
import { eq, and, like, or, desc, asc } from 'drizzle-orm';

// Customer type definition
export interface Customer extends BaseEntity {
  name: string;
  document?: string;
  phone?: string;
  email?: string;
  address?: string;
  birthDate?: string; // YYYY-MM-DD format
  isActive: boolean;
  updatedAt?: Date;
}

// Search filters for customers
export interface CustomerSearchFilters {
  query?: string;
  document?: string;
  phone?: string;
  email?: string;
  isActive?: boolean;
}

export class CustomersRepository extends BaseSQLiteRepository<Customer> {
  constructor() {
    super('customers', customers);
  }

  // Custom search method for customers
  async search(filters: CustomerSearchFilters, options: { limit?: number; offset?: number } = {}): Promise<Customer[]> {
    try {
      const conditions = this.buildSearchConditions(filters);
      
      let query = this.db
        .select()
        .from(this.table)
        .where(conditions) as any;

      // Default ordering by name
      query = query.orderBy(asc(this.table.name));

      // Apply pagination
      if (options.limit) {
        query = query.limit(options.limit);
      }
      if (options.offset) {
        query = query.offset(options.offset);
      }

      return await query as Customer[];
    } catch (error) {
      throw new RepositoryError(`Failed to search customers`, 'SEARCH_ERROR', error);
    }
  }

  // Find by document (CPF/CNPJ)
  async findByDocument(document: string): Promise<Customer | null> {
    try {
      const result = await this.db
        .select()
        .from(this.table)
        .where(eq(this.table.document, document))
        .limit(1);

      return (result as Customer[])[0] || null;
    } catch (error) {
      throw new RepositoryError(`Failed to find customer by document: ${document}`, 'FIND_BY_DOCUMENT_ERROR', error);
    }
  }

  // Find by phone
  async findByPhone(phone: string): Promise<Customer | null> {
    try {
      const result = await this.db
        .select()
        .from(this.table)
        .where(eq(this.table.phone, phone))
        .limit(1);

      return (result as Customer[])[0] || null;
    } catch (error) {
      throw new RepositoryError(`Failed to find customer by phone: ${phone}`, 'FIND_BY_PHONE_ERROR', error);
    }
  }

  // Get active customers only
  async findActive(options: { limit?: number; offset?: number } = {}): Promise<Customer[]> {
    try {
      let query = this.db
        .select()
        .from(this.table)
        .where(eq(this.table.isActive, true)) as any;

      query = query.orderBy(asc(this.table.name));

      if (options.limit) {
        query = query.limit(options.limit);
      }
      if (options.offset) {
        query = query.offset(options.offset);
      }

      return await query as Customer[];
    } catch (error) {
      throw new RepositoryError(`Failed to find active customers`, 'FIND_ACTIVE_ERROR', error);
    }
  }

  // Deactivate customer (soft delete)
  async deactivate(id: string): Promise<Customer> {
    try {
      const result = await this.db
        .update(this.table)
        .set({
          isActive: false,
          updatedAt: new Date(),
        })
        .where(eq(this.table.id, id))
        .returning();

      if (!result[0]) {
        throw new NotFoundError('Customer', id);
      }

      return result[0] as Customer;
    } catch (error) {
      if (error instanceof NotFoundError) throw error;
      throw new RepositoryError(`Failed to deactivate customer: ${id}`, 'DEACTIVATE_ERROR', error);
    }
  }

  // Activate customer
  async activate(id: string): Promise<Customer> {
    try {
      const result = await this.db
        .update(this.table)
        .set({
          isActive: true,
          updatedAt: new Date(),
        })
        .where(eq(this.table.id, id))
        .returning();

      if (!result[0]) {
        throw new NotFoundError('Customer', id);
      }

      return result[0] as Customer;
    } catch (error) {
      if (error instanceof NotFoundError) throw error;
      throw new RepositoryError(`Failed to activate customer: ${id}`, 'ACTIVATE_ERROR', error);
    }
  }

  // Build search conditions
  private buildSearchConditions(filters: CustomerSearchFilters): any {
    const conditions = [];

    // Only active customers by default
    if (filters.isActive !== false) {
      conditions.push(eq(this.table.isActive, true));
    }

    if (filters.query) {
      const searchTerm = `%${filters.query}%`;
      conditions.push(or(
        like(this.table.name, searchTerm),
        like(this.table.email, searchTerm),
        like(this.table.address, searchTerm)
      ));
    }

    if (filters.document) {
      conditions.push(eq(this.table.document, filters.document));
    }

    if (filters.phone) {
      conditions.push(eq(this.table.phone, filters.phone));
    }

    if (filters.email) {
      conditions.push(eq(this.table.email, filters.email));
    }

    return conditions.length > 0 ? and(...conditions) : eq(this.table.id, this.table.id);
  }
}

// Export lazy instance
let customersRepositoryInstance: CustomersRepository | null = null;
export const getCustomersRepository = (): CustomersRepository => {
  if (!customersRepositoryInstance) {
    customersRepositoryInstance = new CustomersRepository();
  }
  return customersRepositoryInstance;
};

// Legacy export for compatibility
export const customersRepository = {
  create: (...args: any[]) => getCustomersRepository().create(...args),
  findById: (...args: any[]) => getCustomersRepository().findById(...args),
  findAll: (...args: any[]) => getCustomersRepository().findAll(...args),
  update: (...args: any[]) => getCustomersRepository().update(...args),
  delete: (...args: any[]) => getCustomersRepository().delete(...args),
  count: (...args: any[]) => getCustomersRepository().count(...args)
};