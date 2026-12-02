import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi, RefreshCw, X } from 'lucide-react';

export default function OfflineNotification() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [showRestored, setShowRestored] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const handleOffline = () => {
      setIsOffline(true);
      setShowRestored(false);
      setDismissed(false);
    };

    const handleOnline = () => {
      setIsOffline(false);
      setShowRestored(true);
      setDismissed(false);
      const timer = setTimeout(() => {
        setShowRestored(false);
      }, 4000);
      return () => clearTimeout(timer);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  const checkConnection = async () => {
    setChecking(true);
    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      if (res.ok) {
        setIsOffline(false);
        setShowRestored(true);
        setTimeout(() => setShowRestored(false), 3000);
      }
    } catch {
      setIsOffline(true);
    } finally {
      setChecking(false);
    }
  };

  if (dismissed) return null;

  // OFFLINE STATE BANNER
  if (isOffline) {
    return (
      <div 
        role="alert" 
        className="fixed top-0 left-0 right-0 z-50 bg-[#F05A5B] text-white px-4 py-2.5 shadow-md flex items-center justify-between transition-transform duration-300 animate-slide-down"
      >
        <div className="flex items-center gap-2.5 max-w-4xl mx-auto text-xs sm:text-sm font-medium">
          <WifiOff className="w-4 h-4 shrink-0 animate-pulse" />
          <span>
            <strong>You are currently offline.</strong> You can still explore venues and curate your event requirements — submissions will sync once reconnected.
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={checkConnection}
            disabled={checking}
            className="hidden sm:flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-white/20 hover:bg-white/30 text-white font-semibold transition-colors"
          >
            <RefreshCw className={`w-3 h-3 ${checking ? 'animate-spin' : ''}`} />
            <span>{checking ? 'Checking...' : 'Check Status'}</span>
          </button>

          <button
            onClick={() => setDismissed(true)}
            className="p-1 rounded text-white/80 hover:text-white"
            aria-label="Dismiss offline alert"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // CONNECTION RESTORED TOAST
  if (showRestored) {
    return (
      <div 
        role="status"
        className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#22C55E] text-white px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 text-xs sm:text-sm font-semibold transition-all duration-300 animate-fade-in"
      >
        <Wifi className="w-4 h-4" />
        <span>Back online! Live event concierge and bookings are synchronized.</span>
      </div>
    );
  }

  return null;
}
