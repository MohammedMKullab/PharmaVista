
import Dexie, { type EntityTable } from 'dexie';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  supplier: string;
  price: number;
  sellingPrice?: number; // New additional price field
  cost: number;
  stock: number;
  expiry?: string;
  barcode?: string;
  pharmaceuticalForm?: string;
  effectiveMaterial?: string;
  cansNumber?: number; // Number of cans/boxes
  stripsNumber?: number; // Strips per can
  pillsNumber?: number; // Pills per strip
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  debt?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  contact?: string;
  balance?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Expense {
  id: number;
  date: string;
  category: string;
  description: string;
  amount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Purchase {
  id: number;
  date: string;
  reference: string;
  supplier: string;
  status: string;
  total: number;
  paid?: number;
  due: number;
  items?: Array<{
    productId: number;
    quantity: number;
    price: number;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: number;
  date: string;
  type: "incoming" | "outgoing";
  amount: number;
  reference: string;
  relatedTo: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Audit {
  id: number;
  date: string;
  product: string;
  systemQuantity: number;
  actualQuantity: number;
  difference: number;
  differenceCost?: number; // New field for difference cost
  user?: string; // New field for user/employee
  pillsCount?: number;
  stripsCount?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Sale {
  id: number;
  date: string;
  customer?: string;
  items: Array<{
    id: number;
    name: string;
    price: number;
    quantity: number;
    quantityType: 'cans' | 'strips' | 'pills'; // New field for quantity type
    total: number;
  }>;
  paymentMethod: string;
  subtotal: number;
  tax: number;
  total: number;
  cashierShiftId?: number; // Link to cashier shift
  createdAt: string;
}

export interface ProductCategory {
  id: number;
  name: string;
  description?: string;
  createdAt: string;
}

export interface PharmaceuticalForm {
  id: number;
  name: string;
  description?: string;
  createdAt: string;
}

export interface EffectiveMaterial {
  id: number;
  name: string;
  description?: string;
  dosage?: string;
  createdAt: string;
}

export interface TaxConfiguration {
  id: number;
  name: string;
  rate: number;
  isDefault: boolean;
  createdAt: string;
}

export interface CashierShift {
  id?: number;
  cashierId: number;
  cashierName: string;
  startDate: string;
  endDate?: string;
  startingCash: number;
  endingCash?: number;
  totalSales: number;
  cashSales: number;      // Cash sales only
  cardSales: number;      // Card/Credit sales
  ewalletSales: number;   // E-wallet sales
  status: 'open' | 'closed';
  notes?: string;
}

const db = new Dexie('PharmacyDB') as Dexie & {
  users: EntityTable<User, 'id'>;
  products: EntityTable<Product, 'id'>;
  customers: EntityTable<Customer, 'id'>;
  suppliers: EntityTable<Supplier, 'id'>;
  expenses: EntityTable<Expense, 'id'>;
  purchases: EntityTable<Purchase, 'id'>;
  payments: EntityTable<Payment, 'id'>;
  audits: EntityTable<Audit, 'id'>;
  sales: EntityTable<Sale, 'id'>;
  categories: EntityTable<ProductCategory, 'id'>;
  pharmaceuticalForms: EntityTable<PharmaceuticalForm, 'id'>;
  effectiveMaterials: EntityTable<EffectiveMaterial, 'id'>;
  taxConfigurations: EntityTable<TaxConfiguration, 'id'>;
  cashierShifts: EntityTable<CashierShift, 'id'>;
};

// Schema
db.version(1).stores({
  users: '++id, name, email, role, status, createdAt, updatedAt',
  products: '++id, name, description, category, supplier, price, sellingPrice, cost, stock, expiry, barcode, pharmaceuticalForm, effectiveMaterial, cansNumber, stripsNumber, pillsNumber, createdAt, updatedAt',
  customers: '++id, name, email, phone, address, debt, createdAt, updatedAt',
  suppliers: '++id, name, email, phone, address, contact, balance, createdAt, updatedAt',
  expenses: '++id, date, category, description, amount, createdAt, updatedAt',
  purchases: '++id, date, reference, supplier, status, total, paid, due, items, createdAt, updatedAt',
  payments: '++id, date, type, amount, reference, relatedTo, notes, createdAt, updatedAt',
  audits: '++id, date, product, systemQuantity, actualQuantity, difference, differenceCost, user, pillsCount, stripsCount, notes, createdAt, updatedAt',
  sales: '++id, date, customer, items, paymentMethod, subtotal, tax, total, cashierShiftId, createdAt',
  categories: '++id, name, description, createdAt',
  pharmaceuticalForms: '++id, name, description, createdAt',
  effectiveMaterials: '++id, name, description, dosage, createdAt',
  taxConfigurations: '++id, name, rate, isDefault, createdAt',
  cashierShifts: '++id, cashierId, cashierName, startDate, endDate, startingCash, endingCash, totalSales, cashSales, cardSales, ewalletSales, status, notes',
});

export { db };
