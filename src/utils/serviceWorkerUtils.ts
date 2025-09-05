// Service Worker utility functions
export const registerServiceWorker = async () => {
  if (!('serviceWorker' in navigator)) {
    console.log('Service Worker not supported');
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register('/service-worker.js', {
      scope: '/',
      updateViaCache: 'none'
    });

    console.log('Service Worker registered successfully:', registration.scope);

    // Handle updates gracefully
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;
      if (newWorker) {
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            console.log('New service worker available');
            // Don't force reload, let user decide
          }
        });
      }
    });

    // Handle controller change
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      console.log('Service Worker controller changed');
    });

    return registration;
  } catch (error) {
    console.error('Service Worker registration failed:', error);
    return null;
  }
};

export const unregisterServiceWorker = async () => {
  if ('serviceWorker' in navigator) {
    const registration = await navigator.serviceWorker.ready;
    await registration.unregister();
    console.log('Service Worker unregistered');
  }
};

// Prevent page refresh on tab focus
export const preventPageRefresh = () => {
  // Prevent automatic refresh when tab becomes active
  window.addEventListener('focus', (event) => {
    // Don't reload the page
    event.preventDefault();
  });

  // Prevent refresh on visibility change
  document.addEventListener('visibilitychange', (event) => {
    if (!document.hidden) {
      // Tab is now visible, but don't refresh
      event.preventDefault();
    }
  });

  // Prevent refresh on page show
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      // Page was loaded from cache, don't refresh
      event.preventDefault();
    }
  });
}; 