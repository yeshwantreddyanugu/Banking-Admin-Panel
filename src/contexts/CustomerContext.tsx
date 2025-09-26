import React, { createContext, useContext, useEffect, useState } from 'react';
import { customerStorage, type Customer, initializeDemoData } from '@/lib/storage';

interface CustomerContextType {
  customers: Customer[];
  isLoading: boolean;
  refreshCustomers: () => void;
  addCustomer: (customer: Omit<Customer, 'id' | 'accountNumber' | 'createdAt' | 'updatedAt'>) => Promise<Customer>;
  updateCustomer: (id: string, updates: Partial<Omit<Customer, 'id' | 'accountNumber' | 'createdAt'>>) => Promise<Customer | null>;
  deleteCustomer: (id: string) => Promise<boolean>;
  getCustomerById: (id: string) => Customer | undefined;
  searchCustomers: (query: string) => Customer[];
  filterCustomers: (status?: Customer['status']) => Customer[];
  getTotalBalance: () => number;
  getAverageBalance: () => number;
  getRecentCustomers: (limit?: number) => Customer[];
}

const CustomerContext = createContext<CustomerContextType | undefined>(undefined);

export function useCustomers() {
  const context = useContext(CustomerContext);
  if (context === undefined) {
    throw new Error('useCustomers must be used within a CustomerProvider');
  }
  return context;
}

interface CustomerProviderProps {
  children: React.ReactNode;
}

export function CustomerProvider({ children }: CustomerProviderProps) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshCustomers = () => {
    setIsLoading(true);
    // Simulate loading delay for better UX
    setTimeout(() => {
      const allCustomers = customerStorage.getAll();
      setCustomers(allCustomers);
      setIsLoading(false);
    }, 300);
  };

  useEffect(() => {
    // Initialize demo data on first load
    initializeDemoData();
    refreshCustomers();
  }, []);

  const addCustomer = async (customerData: Omit<Customer, 'id' | 'accountNumber' | 'createdAt' | 'updatedAt'>): Promise<Customer> => {
    const newCustomer = customerStorage.add(customerData);
    refreshCustomers();
    return newCustomer;
  };

  const updateCustomer = async (id: string, updates: Partial<Omit<Customer, 'id' | 'accountNumber' | 'createdAt'>>): Promise<Customer | null> => {
    const updatedCustomer = customerStorage.update(id, updates);
    if (updatedCustomer) {
      refreshCustomers();
    }
    return updatedCustomer;
  };

  const deleteCustomer = async (id: string): Promise<boolean> => {
    const success = customerStorage.delete(id);
    if (success) {
      refreshCustomers();
    }
    return success;
  };

  const getCustomerById = (id: string): Customer | undefined => {
    return customers.find(customer => customer.id === id);
  };

  const searchCustomers = (query: string): Customer[] => {
    if (!query.trim()) return customers;
    
    const lowercaseQuery = query.toLowerCase().trim();
    return customers.filter(customer => 
      customer.holderName.toLowerCase().includes(lowercaseQuery) ||
      customer.accountNumber.includes(query) ||
      customer.pan.toLowerCase().includes(lowercaseQuery) ||
      customer.email?.toLowerCase().includes(lowercaseQuery) ||
      customer.phone?.includes(query)
    );
  };

  const filterCustomers = (status?: Customer['status']): Customer[] => {
    if (!status) return customers;
    return customers.filter(customer => customer.status === status);
  };

  const getTotalBalance = (): number => {
    return customers
      .filter(customer => customer.status !== 'closed')
      .reduce((total, customer) => total + customer.balance, 0);
  };

  const getAverageBalance = (): number => {
    const activeCustomers = customers.filter(customer => customer.status !== 'closed');
    if (activeCustomers.length === 0) return 0;
    return getTotalBalance() / activeCustomers.length;
  };

  const getRecentCustomers = (limit: number = 5): Customer[] => {
    return [...customers]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
  };

  const contextValue: CustomerContextType = {
    customers,
    isLoading,
    refreshCustomers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    getCustomerById,
    searchCustomers,
    filterCustomers,
    getTotalBalance,
    getAverageBalance,
    getRecentCustomers,
  };

  return (
    <CustomerContext.Provider value={contextValue}>
      {children}
    </CustomerContext.Provider>
  );
}