import { useState, useEffect, useRef } from 'react';
import { fetchWithOfflineSupport, saveRecord, deleteRecord } from '@/services/syncService';
import { useOfflineStore } from '@/stores/offlineStore';

export type DataType = 'products' | 'customers' | 'suppliers' | 'expenses' | 'users' | 'payments' | 'audits' | 'purchases' | 'sales' | 'categories' | 'pharmaceuticalForms' | 'effectiveMaterials' | 'taxConfigurations' | 'cashierShifts';

export function useOfflineData<T extends { id?: number }>(type: DataType, apiEndpoint: string) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const { isOnline, offlineMode } = useOfflineStore();
  const hasInitialized = useRef(false);
  const lastFetchTime = useRef<number>(0);

  useEffect(() => {
    const fetchData = async () => {
      // Prevent unnecessary refetches when returning to tab
      const now = Date.now();
      const timeSinceLastFetch = now - lastFetchTime.current;
      
      // If we have data and it's been less than 30 seconds since last fetch, don't refetch
      if (hasInitialized.current && data.length > 0 && timeSinceLastFetch < 30000) {
        return;
      }

      setLoading(true);
      try {
        const result = await fetchWithOfflineSupport<T>(type, apiEndpoint);
        setData(result);
        setError(null);
        lastFetchTime.current = now;
        hasInitialized.current = true;
      } catch (err) {
        console.error(`Error fetching ${type}:`, err);
        setError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [type, apiEndpoint]); // Removed isOnline and offlineMode from dependencies

  const refresh = async () => {
    setLoading(true);
    try {
      const result = await fetchWithOfflineSupport<T>(type, apiEndpoint);
      setData(result);
      setError(null);
      lastFetchTime.current = Date.now();
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  };

  const addOrUpdate = async (itemData: Omit<T, 'id'> | T): Promise<T> => {
    try {
      const savedItem = await saveRecord<T>(type, itemData as T);
      
      // Update the local state with the new/updated item
      setData(currentData => {
        const existingIndex = currentData.findIndex(item => item.id === savedItem.id);
        if (existingIndex >= 0) {
          // Update existing item
          return [
            ...currentData.slice(0, existingIndex),
            savedItem,
            ...currentData.slice(existingIndex + 1)
          ];
        } else {
          // Add new item
          return [...currentData, savedItem];
        }
      });
      
      return savedItem;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    }
  };

  const remove = async (id: number): Promise<void> => {
    try {
      await deleteRecord(type, id);
      
      // Remove the item from local state
      setData(currentData => currentData.filter(item => item.id !== id));
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    }
  };

  return { 
    data, 
    loading, 
    error, 
    refresh, 
    addOrUpdate, 
    remove 
  };
}
