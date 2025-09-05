// Cache utility functions
export const clearAllCaches = async () => {
  if ('caches' in window) {
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames.map(cacheName => caches.delete(cacheName))
    );
    console.log('All caches cleared');
  }
};

export const clearServiceWorkerCache = async () => {
  if ('caches' in window) {
    const cacheNames = await caches.keys();
    const swCaches = cacheNames.filter(name => name.includes('pharma-vista'));
    await Promise.all(
      swCaches.map(cacheName => caches.delete(cacheName))
    );
    console.log('Service Worker caches cleared');
  }
};

// Prevent aggressive caching
export const setupCacheHeaders = () => {
  // Add cache control headers to prevent aggressive caching
  const meta = document.createElement('meta');
  meta.httpEquiv = 'Cache-Control';
  meta.content = 'no-cache, no-store, must-revalidate';
  document.head.appendChild(meta);

  const pragma = document.createElement('meta');
  pragma.httpEquiv = 'Pragma';
  pragma.content = 'no-cache';
  document.head.appendChild(pragma);

  const expires = document.createElement('meta');
  expires.httpEquiv = 'Expires';
  expires.content = '0';
  document.head.appendChild(expires);
};

// Check if page was loaded from cache
export const isPageFromCache = () => {
  const navigationEntry = window.performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
  return navigationEntry?.type === 'back_forward';
};

// Prevent back/forward cache issues
export const preventBFCache = () => {
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      // Page was loaded from back-forward cache
      console.log('Page loaded from BFCache');
      // Don't refresh, just log
    }
  });
}; 