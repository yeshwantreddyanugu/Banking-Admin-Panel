/**
 * Banking Admin Panel - Local Storage Service
 * 
 * This service handles all data persistence using localStorage only.
 * All data is validated with schemas and properly serialized.
 * 
 * Future extension: Replace localStorage calls with API calls
 * to connect to a real database backend.
 */

import { z } from 'zod';

// Storage keys with versioning
const STORAGE_KEYS = {
  SESSION: 'bank.session.v1',
  CUSTOMERS: 'bank.customers.v1',
} as const;

// Customer schema for validation
export const CustomerSchema = z.object({
  id: z.string(),
  accountNumber: z.string().length(12),
  holderName: z.string().min(1, 'Holder name is required'),
  email: z.string().email('Invalid email address').optional(),
  phone: z.string().optional(),
  pan: z.string().length(10, 'PAN must be 10 characters'),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  balance: z.number().min(0, 'Balance must be non-negative'),
  status: z.enum(['active', 'frozen', 'closed']),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Customer = z.infer<typeof CustomerSchema>;

// Session schema
export const SessionSchema = z.object({
  user: z.object({
    email: z.string().email(),
    name: z.string(),
  }),
  token: z.string(),
  expiresAt: z.string(),
  rememberMe: z.boolean(),
});

export type Session = z.infer<typeof SessionSchema>;

// Generic storage utilities
function getFromStorage<T>(key: string, schema: z.ZodSchema<T>): T | null {
  try {
    const item = localStorage.getItem(key);
    if (!item) return null;
    
    const parsed = JSON.parse(item);
    return schema.parse(parsed);
  } catch (error) {
    console.warn(`Invalid data in storage for key ${key}:`, error);
    localStorage.removeItem(key);
    return null;
  }
}

function setInStorage<T>(key: string, data: T, schema: z.ZodSchema<T>): void {
  try {
    const validated = schema.parse(data);
    localStorage.setItem(key, JSON.stringify(validated));
  } catch (error) {
    console.error(`Failed to save data to storage for key ${key}:`, error);
    throw error;
  }
}

// Session management
export const sessionStorage = {
  get(): Session | null {
    return getFromStorage(STORAGE_KEYS.SESSION, SessionSchema);
  },

  set(session: Session): void {
    setInStorage(STORAGE_KEYS.SESSION, session, SessionSchema);
  },

  clear(): void {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  },

  isValid(): boolean {
    const session = this.get();
    if (!session) return false;
    
    const now = new Date();
    const expiresAt = new Date(session.expiresAt);
    return now < expiresAt;
  }
};

// Customer management
export const customerStorage = {
  getAll(): Customer[] {
    const customers = getFromStorage(STORAGE_KEYS.CUSTOMERS, z.array(CustomerSchema));
    return customers || [];
  },

  save(customers: Customer[]): void {
    setInStorage(STORAGE_KEYS.CUSTOMERS, customers, z.array(CustomerSchema));
  },

  add(customer: Omit<Customer, 'id' | 'accountNumber' | 'createdAt' | 'updatedAt'>): Customer {
    const customers = this.getAll();
    const now = new Date().toISOString();
    
    const newCustomer: Customer = {
      ...customer,
      id: generateId(),
      accountNumber: generateUniqueAccountNumber(customers),
      createdAt: now,
      updatedAt: now,
    };

    const validated = CustomerSchema.parse(newCustomer);
    customers.push(validated);
    this.save(customers);
    
    return validated;
  },

  update(id: string, updates: Partial<Omit<Customer, 'id' | 'accountNumber' | 'createdAt'>>): Customer | null {
    const customers = this.getAll();
    const index = customers.findIndex(c => c.id === id);
    
    if (index === -1) return null;
    
    const updatedCustomer = {
      ...customers[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    const validated = CustomerSchema.parse(updatedCustomer);
    customers[index] = validated;
    this.save(customers);
    
    return validated;
  },

  delete(id: string): boolean {
    const customers = this.getAll();
    const filtered = customers.filter(c => c.id !== id);
    
    if (filtered.length === customers.length) return false;
    
    this.save(filtered);
    return true;
  },

  findById(id: string): Customer | null {
    const customers = this.getAll();
    return customers.find(c => c.id === id) || null;
  },

  findByAccountNumber(accountNumber: string): Customer | null {
    const customers = this.getAll();
    return customers.find(c => c.accountNumber === accountNumber) || null;
  },

  // Export/Import functionality
  exportToJson(): string {
    const customers = this.getAll();
    return JSON.stringify(customers, null, 2);
  },

  importFromJson(jsonString: string): { success: boolean; error?: string; imported?: number } {
    try {
      const data = JSON.parse(jsonString);
      const customers = z.array(CustomerSchema).parse(data);
      
      this.save(customers);
      return { success: true, imported: customers.length };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Invalid JSON format'
      };
    }
  }
};

// Utility functions
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function generateUniqueAccountNumber(existingCustomers: Customer[]): string {
  const currentYear = new Date().getFullYear().toString();
  const existingNumbers = new Set(existingCustomers.map(c => c.accountNumber));
  
  let attempts = 0;
  let accountNumber: string;
  
  do {
    const randomDigits = Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
    accountNumber = currentYear + randomDigits;
    attempts++;
    
    if (attempts > 100) {
      throw new Error('Unable to generate unique account number after 100 attempts');
    }
  } while (existingNumbers.has(accountNumber));
  
  return accountNumber;
}

// Initialize with demo data if no customers exist
export function initializeDemoData(): void {
  const existingCustomers = customerStorage.getAll();
  
  if (existingCustomers.length === 0) {
    const demoCustomers: Omit<Customer, 'id' | 'accountNumber' | 'createdAt' | 'updatedAt'>[] = [
      {
        holderName: 'John Anderson',
        email: 'john.anderson@email.com',
        phone: '+1-555-0123',
        pan: 'ABCDE1234F',
        addressLine1: '123 Oak Street',
        city: 'Springfield',
        state: 'IL',
        postalCode: '62701',
        balance: 15750.00,
        status: 'active',
      },
      {
        holderName: 'Sarah Johnson',
        email: 'sarah.johnson@email.com',
        phone: '+1-555-0124',
        pan: 'FGHIJ5678K',
        addressLine1: '456 Pine Avenue',
        city: 'Madison',
        state: 'WI',
        postalCode: '53703',
        balance: 8320.50,
        status: 'active',
      },
      {
        holderName: 'Michael Davis',
        email: 'michael.davis@email.com',
        phone: '+1-555-0125',
        pan: 'LMNOP9012Q',
        addressLine1: '789 Elm Drive',
        city: 'Austin',
        state: 'TX',
        postalCode: '73301',
        balance: 23100.75,
        status: 'frozen',
      },
      {
        holderName: 'Emily Wilson',
        email: 'emily.wilson@email.com',
        phone: '+1-555-0126',
        pan: 'RSTUV3456W',
        addressLine1: '321 Maple Lane',
        city: 'Denver',
        state: 'CO',
        postalCode: '80202',
        balance: 5640.25,
        status: 'active',
      },
      {
        holderName: 'Robert Taylor',
        email: 'robert.taylor@email.com',
        phone: '+1-555-0127',
        pan: 'XYZAB7890C',
        addressLine1: '654 Cedar Court',
        city: 'Seattle',
        state: 'WA',
        postalCode: '98101',
        balance: 0.00,
        status: 'closed',
      },
    ];

    demoCustomers.forEach(customer => {
      customerStorage.add(customer);
    });

    console.log('Demo data initialized with 5 customers');
  }
}