import { create } from 'zustand';

interface OfflineState {
  isOnline: boolean;
  isFirstLoad: boolean;
  pendingSync: boolean;
  offlineMode: boolean;
  lastOnlineStatus: boolean;
  setOnlineStatus: (status: boolean) => void;
  setPendingSync: (status: boolean) => void;
  setOfflineMode: (enabled: boolean) => void;
  syncComplete: () => void;
}

export const useOfflineStore = create<OfflineState>((set, get) => ({
  isOnline: navigator.onLine,
  isFirstLoad: true,
  pendingSync: false,
  offlineMode: localStorage.getItem('offlineMode') === 'true',
  lastOnlineStatus: navigator.onLine,
  
  setOnlineStatus: (status: boolean) => {
    const currentState = get();
    // Only update if status actually changed to prevent unnecessary re-renders
    if (currentState.isOnline !== status) {
      set({ 
        isOnline: status,
        lastOnlineStatus: currentState.isOnline,
        pendingSync: status ? true : false 
      });
    }
  },
  
  setPendingSync: (status: boolean) => set({ 
    pendingSync: status 
  }),
  
  setOfflineMode: (enabled: boolean) => {
    localStorage.setItem('offlineMode', String(enabled));
    set({ offlineMode: enabled });
  },
  
  syncComplete: () => set({
    isFirstLoad: false,
    pendingSync: false
  })
}));

// Setup online/offline listeners with debouncing
export const initOfflineListeners = () => {
  const { setOnlineStatus } = useOfflineStore.getState();
  let onlineTimeout: NodeJS.Timeout;
  let offlineTimeout: NodeJS.Timeout;
  
  window.addEventListener('online', () => {
    clearTimeout(offlineTimeout);
    onlineTimeout = setTimeout(() => setOnlineStatus(true), 100);
  });
  
  window.addEventListener('offline', () => {
    clearTimeout(onlineTimeout);
    offlineTimeout = setTimeout(() => setOnlineStatus(false), 100);
  });
};
