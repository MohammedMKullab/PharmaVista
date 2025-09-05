import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { toast } from 'sonner';

// Global error handler for fetch operations
const originalFetch = window.fetch;
window.fetch = async function(...args) {
  try {
    const response = await originalFetch(...args);
    return response;
  } catch (error) {
    // If error occurs and it's a network error, show offline message
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      // Only show the toast once
      if (!window.navigator.onLine) {
        toast.error('Network error: You appear to be offline');
      }
    }
    throw error;
  }
};

// Prevent page refresh on various events
window.addEventListener('beforeunload', (event) => {
  // Don't prevent unload, just log it
  console.log('Page is about to unload');
});

window.addEventListener('pagehide', (event) => {
  // Page is being hidden, but don't refresh when returning
  console.log('Page is being hidden');
});

// Prevent automatic refresh when tab becomes active
window.addEventListener('focus', (event) => {
  // Don't reload the page when tab becomes active
  console.log('Tab became active');
});

// Prevent refresh on visibility change
document.addEventListener('visibilitychange', (event) => {
  if (!document.hidden) {
    // Tab is now visible, but don't refresh
    console.log('Tab became visible');
  }
});

createRoot(document.getElementById("root")!).render(<App />);
