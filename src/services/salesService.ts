
import { db, Sale as DBSale } from '@/db/db';

// Use the Sale interface from the database
export type Sale = DBSale;

export const saveSale = async (sale: Omit<Sale, 'id'>): Promise<Sale> => {
  try {
    const id = await db.sales.add(sale);
    return { ...sale, id };
  } catch (error) {
    console.error('Error saving sale:', error);
    throw error;
  }
};

export const getSales = async (): Promise<Sale[]> => {
  try {
    return await db.sales.toArray();
  } catch (error) {
    console.error('Error fetching sales:', error);
    return [];
  }
};
