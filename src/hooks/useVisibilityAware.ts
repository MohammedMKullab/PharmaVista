import { useEffect, useRef } from 'react';

export function useVisibilityAware() {
  const isVisible = useRef(true);
  const lastVisibilityChange = useRef<number>(Date.now());

  useEffect(() => {
    const handleVisibilityChange = () => {
      const now = Date.now();
      const wasVisible = isVisible.current;
      isVisible.current = !document.hidden;
      lastVisibilityChange.current = now;

      // Log visibility changes for debugging
      console.log(`Page ${isVisible.current ? 'became visible' : 'became hidden'} at ${new Date().toISOString()}`);
    };

    const handleFocus = () => {
      const now = Date.now();
      const timeSinceLastChange = now - lastVisibilityChange.current;
      
      // Only log if it's been more than 1 second since last visibility change
      if (timeSinceLastChange > 1000) {
        console.log('Tab gained focus');
      }
    };

    const handleBlur = () => {
      console.log('Tab lost focus');
    };

    // Set initial state
    isVisible.current = !document.hidden;

    // Add event listeners
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  return {
    isVisible: isVisible.current,
    lastVisibilityChange: lastVisibilityChange.current
  };
}

// Hook to prevent unnecessary re-renders when returning to tab
export function usePreventRefetch<T>(data: T[], minIntervalMs: number = 30000) {
  const lastFetchTime = useRef<number>(0);
  const hasData = useRef<boolean>(false);

  useEffect(() => {
    if (data.length > 0) {
      hasData.current = true;
    }
  }, [data.length]);

  const shouldRefetch = () => {
    const now = Date.now();
    const timeSinceLastFetch = now - lastFetchTime.current;
    
    // Don't refetch if we have data and it's been less than the minimum interval
    if (hasData.current && data.length > 0 && timeSinceLastFetch < minIntervalMs) {
      return false;
    }
    
    lastFetchTime.current = now;
    return true;
  };

  return { shouldRefetch };
} 