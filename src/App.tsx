import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { CurrencyProvider } from "./contexts/CurrencyContext";
import { Toaster } from "./components/ui/sonner";
import OfflineIndicator from "./components/ui/OfflineIndicator";
import { useEffect } from "react";
import { initOfflineListeners } from "./stores/offlineStore";
import { registerServiceWorker, preventPageRefresh } from "./utils/serviceWorkerUtils";
import { setupCacheHeaders, preventBFCache } from "./utils/cacheUtils";

// Import i18n configuration
import "./i18n";
import Routers from "./pages";

const App = () => {
  useEffect(() => {
    // Setup cache headers to prevent aggressive caching
    setupCacheHeaders();
    
    // Prevent page refresh when returning to tab
    preventPageRefresh();
    
    // Prevent back-forward cache issues
    preventBFCache();

    // Register service worker with better configuration
    registerServiceWorker();

    // Initialize offline listeners
    initOfflineListeners();
  }, []);

  return (
    <BrowserRouter>
      <ThemeProvider>
        <CurrencyProvider>
          <AuthProvider>
            <Routers />
            <Toaster position="top-right" />
            <OfflineIndicator />
          </AuthProvider>
        </CurrencyProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
};

export default App;
