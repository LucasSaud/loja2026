'use client';

import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import type { Product, Customer, Employee, Sale, Supplier, StoreConfig } from '@/lib/types';

interface DataContextProps {
  products: Product[];
  customers: Customer[];
  employees: Employee[];
  suppliers: Supplier[];
  sales: Sale[];
  config: StoreConfig;
  isLoading: boolean;
  authenticatedEmployee: Employee | null;
  setAuthenticatedEmployee: (employee: Employee | null) => void;
  saveConfig: (config: StoreConfig) => void;
  updateCustomer: (customer: Customer) => void;
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => void;
  deleteCustomer: (id: string) => void;
  updateEmployee: (employee: Employee) => void;
  addEmployee: (employee: Omit<Employee, 'id' | 'createdAt' | 'updatedAt' | 'employeeCode'>) => void;
  deleteEmployee: (id: string) => void;
  updateProduct: (product: Product) => void;
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => void;
  deleteProduct: (id: string) => void;
  addSale: (sale: Omit<Sale, 'id'>) => void;
  confirmPayment: (saleId: string) => void;
  getProductById: (id: string) => Product | undefined;
  addSupplier: (supplier: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSupplier: (supplier: Supplier) => void;
  deleteSupplier: (id: string) => void;
}

const DataContext = createContext<DataContextProps | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

interface DataProviderProps {
  children: ReactNode;
}

export const DataProvider = ({ children }: DataProviderProps) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [config, setConfig] = useState<StoreConfig>({
    storeName: 'Fashion Store',
    cnpj: '12.345.678/0001-99',
    address: 'Rua da Moda, 123, Centro',
    phone: '(11) 98765-4321'
  });
  const [isLoading, setIsLoading] = useState(true);
  const [authenticatedEmployee, setAuthenticatedEmployee] = useState<Employee | null>(null);

  // Carregar dados da API
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        
        // Carregar dados via API
        const productsResponse = await fetch('/api/products');
        const productsData = productsResponse.ok ? await productsResponse.json() : [];
        
        const customersResponse = await fetch('/api/customers');
        const customersData = customersResponse.ok ? await customersResponse.json() : [];

        const salesResponse = await fetch('/api/sales');
        const salesData = salesResponse.ok ? await salesResponse.json() : [];

        setProducts(productsData.data || []);
        setCustomers(customersData.data || []);
        setSales(salesData.data || []);

        // Mock data para funcionários e fornecedores
        const mockEmployees: Employee[] = [
          {
            id: '1',
            employeeCode: 'EMP001',
            firstName: 'João',
            lastName: 'Silva',
            email: 'joao@loja.com',
            role: 'Gerente',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        ];

        const mockSuppliers: Supplier[] = [
          {
            id: '1',
            name: 'Fashion Supplier Ltda',
            cnpj: '98.765.432/0001-10',
            email: 'contato@fashionsupplier.com',
            phoneNumber: '(11) 3456-7890',
            address: 'Rua do Fornecedor, 456',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        ];

        setEmployees(mockEmployees);
        setSuppliers(mockSuppliers);

        // Carregar configuração e funcionário autenticado
        const storedConfig = localStorage.getItem('storeConfig');
        if (storedConfig) {
          setConfig(JSON.parse(storedConfig));
        }

        const storedEmployee = sessionStorage.getItem('authenticatedEmployee');
        if (storedEmployee) {
          setAuthenticatedEmployee(JSON.parse(storedEmployee));
        }

      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const saveConfig = (newConfig: StoreConfig) => {
    setConfig(newConfig);
    localStorage.setItem('storeConfig', JSON.stringify(newConfig));
    if (newConfig.storeName) {
      document.title = newConfig.storeName;
    }
  };

  const addCustomer = async (newCustomerData: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCustomerData)
      });
      
      if (!response.ok) throw new Error('Erro ao criar cliente');
      
      const data = await response.json();
      setCustomers(prev => [data.data, ...prev]);
    } catch (error) {
      console.error('Erro ao adicionar cliente:', error);
      throw error;
    }
  };

  const updateCustomer = (updatedCustomer: Customer) => {
    setCustomers(customers.map(c => 
      c.id === updatedCustomer.id ? { ...c, ...updatedCustomer, updatedAt: new Date().toISOString() } : c
    ));
  };

  const deleteCustomer = (customerId: string) => {
    setCustomers(customers.filter(c => c.id !== customerId));
  };

  const updateProduct = (updatedProduct: Product) => {
    setProducts(products.map(p => 
      p.id === updatedProduct.id ? { ...p, ...updatedProduct, updatedAt: new Date().toISOString() } : p
    ));
  };

  const addProduct = async (newProductData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProductData)
      });
      
      if (!response.ok) throw new Error('Erro ao criar produto');
      
      const data = await response.json();
      setProducts(prev => [data.data, ...prev]);
    } catch (error) {
      console.error('Erro ao adicionar produto:', error);
      throw error;
    }
  };

  const deleteProduct = (productId: string) => {
    setProducts(products.filter(p => p.id !== productId));
  };

  const addSale = async (newSaleData: Omit<Sale, 'id'>) => {
    try {
      // Mapear para formato da API
      const apiSaleData = {
        customerId: newSaleData.customerId,
        paymentMethod: newSaleData.paymentMethod,
        items: newSaleData.items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discount: item.discount || 0
        }))
      };

      const response = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiSaleData)
      });
      
      if (!response.ok) throw new Error('Erro ao criar venda');
      
      const data = await response.json();
      const newSale = data.data;
      
      setSales(prev => [newSale, ...prev]);
      
      // Atualizar estoque localmente
      setProducts(prev => prev.map(product => {
        const saleItem = newSaleData.items.find(item => item.productId === product.id);
        if (saleItem) {
          return {
            ...product,
            stock: Math.max(0, (product.stock || 0) - saleItem.quantity)
          };
        }
        return product;
      }));

    } catch (error) {
      console.error('Erro ao adicionar venda:', error);
      throw error;
    }
  };

  const confirmPayment = (saleId: string) => {
    setSales(sales.map(sale => 
      sale.id === saleId ? { ...sale, status: 'Pago' as const } : sale
    ));
  };

  const getProductById = (id: string): Product | undefined => {
    return products.find(p => p.id === id);
  };

  const addEmployee = (newEmployeeData: Omit<Employee, 'id' | 'createdAt' | 'updatedAt' | 'employeeCode'>) => {
    const newEmployee: Employee = {
      ...newEmployeeData,
      id: crypto.randomUUID(),
      employeeCode: `EMP${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setEmployees([...employees, newEmployee]);
  };

  const updateEmployee = (updatedEmployee: Employee) => {
    setEmployees(employees.map(e => 
      e.id === updatedEmployee.id ? { ...e, ...updatedEmployee, updatedAt: new Date().toISOString() } : e
    ));
  };

  const deleteEmployee = (employeeId: string) => {
    setEmployees(employees.filter(e => e.id !== employeeId));
  };

  const addSupplier = (newSupplierData: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newSupplier: Supplier = {
      ...newSupplierData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setSuppliers([...suppliers, newSupplier]);
  };

  const updateSupplier = (updatedSupplier: Supplier) => {
    setSuppliers(suppliers.map(s => 
      s.id === updatedSupplier.id ? { ...s, ...updatedSupplier, updatedAt: new Date().toISOString() } : s
    ));
  };

  const deleteSupplier = (supplierId: string) => {
    setSuppliers(suppliers.filter(s => s.id !== supplierId));
  };

  const value = {
    products,
    customers,
    employees,
    suppliers,
    sales,
    config,
    isLoading,
    authenticatedEmployee,
    setAuthenticatedEmployee,
    saveConfig,
    updateCustomer,
    addCustomer,
    deleteCustomer,
    updateEmployee,
    addEmployee,
    deleteEmployee,
    updateProduct,
    addProduct,
    deleteProduct,
    addSale,
    confirmPayment,
    getProductById,
    addSupplier,
    updateSupplier,
    deleteSupplier,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};