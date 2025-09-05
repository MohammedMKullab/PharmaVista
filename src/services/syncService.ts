
import { db } from '@/db/db';
import { useOfflineStore } from '@/stores/offlineStore';

// Define table mapping
const tableMapping = {
  'users': 'users',
  'products': 'products',
  'customers': 'customers',
  'suppliers': 'suppliers',
  'expenses': 'expenses',
  'purchases': 'purchases',
  'payments': 'payments',
  'audits': 'audits',
  'sales': 'sales',
  'categories': 'categories',
  'pharmaceuticalForms': 'pharmaceuticalForms',
  'effectiveMaterials': 'effectiveMaterials',
  'taxConfigurations': 'taxConfigurations',
  'cashierShifts': 'cashierShifts',
} as const;

type TableType = keyof typeof tableMapping;

export async function fetchWithOfflineSupport<T>(
  dataType: string,
  apiEndpoint: string
): Promise<T[]> {
  const { isOnline, offlineMode } = useOfflineStore.getState();
  
  try {
    // Always try to fetch from IndexedDB first for better performance
    const localData = await getLocalData<T>(dataType as TableType);
    
    // If offline or in offline mode, return local data
    if (!isOnline || offlineMode) {
      return localData;
    }
    
    // If online, try to fetch from API and update local storage
    try {
      const response = await fetch(apiEndpoint);
      if (response.ok) {
        const apiData = await response.json();
        await updateLocalData(dataType as TableType, apiData);
        return apiData;
      }
    } catch (error) {
      console.warn(`Failed to fetch from API, using local data:`, error);
    }
    
    return localData;
  } catch (error) {
    console.error(`Error in fetchWithOfflineSupport:`, error);
    throw error;
  }
}

export async function saveRecord<T extends { id?: number }>(
  dataType: string,
  record: T
): Promise<T> {
  const { isOnline, offlineMode } = useOfflineStore.getState();
  
  try {
    // Save to IndexedDB first
    const savedRecord = await saveToLocal<T>(dataType as TableType, record);
    
    // If online and not in offline mode, try to sync with API
    if (isOnline && !offlineMode) {
      try {
        const method = record.id ? 'PUT' : 'POST';
        const endpoint = record.id ? `/api/${dataType}/${record.id}` : `/api/${dataType}`;
        
        const response = await fetch(endpoint, {
          method,
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(record),
        });
        
        if (response.ok) {
          const apiRecord = await response.json();
          return apiRecord;
        }
      } catch (error) {
        console.warn(`Failed to sync with API, saved locally:`, error);
      }
    }
    
    return savedRecord;
  } catch (error) {
    console.error(`Error saving record:`, error);
    throw error;
  }
}

export async function deleteRecord(
  dataType: string,
  id: number
): Promise<void> {
  const { isOnline, offlineMode } = useOfflineStore.getState();
  
  try {
    // Delete from IndexedDB first
    await deleteFromLocal(dataType as TableType, id);
    
    // If online and not in offline mode, try to sync with API
    if (isOnline && !offlineMode) {
      try {
        const response = await fetch(`/api/${dataType}/${id}`, {
          method: 'DELETE',
        });
        
        if (!response.ok) {
          console.warn(`Failed to delete from API, deleted locally`);
        }
      } catch (error) {
        console.warn(`Failed to sync deletion with API:`, error);
      }
    }
  } catch (error) {
    console.error(`Error deleting record:`, error);
    throw error;
  }
}

export async function syncData(): Promise<void> {
  const { isOnline, offlineMode } = useOfflineStore.getState();
  
  if (!isOnline || offlineMode) {
    throw new Error('Cannot sync while offline');
  }

  try {
    // Sync all data types
    const dataTypes = Object.keys(tableMapping) as TableType[];
    
    for (const dataType of dataTypes) {
      try {
        const response = await fetch(`/api/${dataType}`);
        if (response.ok) {
          const apiData = await response.json();
          await updateLocalData(dataType, apiData);
        }
      } catch (error) {
        console.warn(`Failed to sync ${dataType}:`, error);
      }
    }
  } catch (error) {
    console.error('Sync failed:', error);
    throw error;
  }
}

async function getLocalData<T>(dataType: TableType): Promise<T[]> {
  const tableName = tableMapping[dataType];
  if (!tableName) {
    throw new Error(`Unknown data type: ${dataType}`);
  }
  
  const table = (db as any)[tableName];
  if (!table) {
    throw new Error(`Table not found: ${tableName}`);
  }
  
  return await table.toArray();
}

async function updateLocalData<T>(dataType: TableType, data: T[]): Promise<void> {
  const tableName = tableMapping[dataType];
  if (!tableName) {
    throw new Error(`Unknown data type: ${dataType}`);
  }
  
  const table = (db as any)[tableName];
  if (!table) {
    throw new Error(`Table not found: ${tableName}`);
  }
  
  await table.clear();
  await table.bulkAdd(data);
}

async function saveToLocal<T extends { id?: number }>(
  dataType: TableType,
  record: T
): Promise<T> {
  const tableName = tableMapping[dataType];
  if (!tableName) {
    throw new Error(`Unknown data type: ${dataType}`);
  }
  
  const table = (db as any)[tableName];
  if (!table) {
    throw new Error(`Table not found: ${tableName}`);
  }
  
  if (record.id) {
    // Update existing record
    await table.put(record);
    return record;
  } else {
    // Add new record
    const id = await table.add(record);
    return { ...record, id };
  }
}

async function deleteFromLocal(dataType: TableType, id: number): Promise<void> {
  const tableName = tableMapping[dataType];
  if (!tableName) {
    throw new Error(`Unknown data type: ${dataType}`);
  }
  
  const table = (db as any)[tableName];
  if (!table) {
    throw new Error(`Table not found: ${tableName}`);
  }
  
  await table.delete(id);
}
