
import React, { useEffect, useState } from 'react';
import { useOfflineStore } from '@/stores/offlineStore';
import { useTranslation } from 'react-i18next';
import { WifiOff, RefreshCw, Database, CheckSquare } from 'lucide-react';
import { Button } from './button';
import { syncData } from '@/services/syncService';
import { toast } from 'sonner';

const OfflineIndicator: React.FC = () => {
  const { t } = useTranslation();
  const { isOnline, pendingSync, offlineMode, setOfflineMode } = useOfflineStore();
  const [syncing, setSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await syncData();
      setSyncSuccess(true);
      toast.success(t('common.syncComplete'));
      setTimeout(() => setSyncSuccess(false), 3000);
    } catch (error) {
      toast.error(t('common.syncFailed'));
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    // Check connection status when component mounts
    const checkConnection = () => {
      if (navigator.onLine && !isOnline) {
        toast.info(t('common.backOnline'));
      } else if (!navigator.onLine && isOnline) {
        toast.warning(t('common.nowOffline'));
      }
    };

    // Listen for online/offline events
    window.addEventListener('online', checkConnection);
    window.addEventListener('offline', checkConnection);

    return () => {
      window.removeEventListener('online', checkConnection);
      window.removeEventListener('offline', checkConnection);
    };
  }, [isOnline, t]);

  // Determine the status message and color
  const getStatusInfo = () => {
    if (!isOnline) {
      return {
        icon: <WifiOff className="h-4 w-4" />,
        text: t('common.offline'),
        color: 'bg-destructive text-destructive-foreground'
      };
    }
    if (offlineMode) {
      return {
        icon: <Database className="h-4 w-4" />,
        text: t('common.offlineMode'),
        color: 'bg-warning text-warning-foreground'
      };
    }
    if (syncSuccess) {
      return {
        icon: <CheckSquare className="h-4 w-4" />,
        text: t('common.syncComplete'),
        color: 'bg-green-600 text-white'
      };
    }
    return null;
  };

  const statusInfo = getStatusInfo();

  if (!statusInfo) return null;

  return (
    <div className={`fixed bottom-4 end-4 z-50 rounded-lg shadow-lg`}>
      <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${statusInfo.color}`}>
        {statusInfo.icon}
        <span className="text-sm font-medium">{statusInfo.text}</span>
        
        {isOnline && !syncSuccess && (
          <Button 
            size="sm" 
            variant="ghost" 
            className="h-6 px-2 ml-2 hover:bg-black/20"
            onClick={handleSync}
            disabled={syncing}
          >
            <RefreshCw className={`h-3 w-3 ${syncing ? 'animate-spin' : ''}`} />
            <span className="ml-1 text-xs">{syncing ? t('common.syncing') : t('common.sync')}</span>
          </Button>
        )}
        
        {isOnline && !syncSuccess && (
          <Button
            size="sm"
            variant="ghost"
            className="h-6 px-2 hover:bg-black/20"
            onClick={() => setOfflineMode(!offlineMode)}
          >
            <span className="text-xs">
              {offlineMode ? t('common.goOnline') : t('common.goOffline')}
            </span>
          </Button>
        )}
      </div>
    </div>
  );
};

export default OfflineIndicator;
