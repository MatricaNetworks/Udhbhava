import React, { useState, useEffect } from 'react';
import { Cookie, X, ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';

export default function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [preferences, setPreferences] = useState({
    necessary: true,
    analytics: true,
    personalization: true
  });

  useEffect(() => {
    const consent = localStorage.getItem('udhbhava_cookie_consent');
    if (!consent) {
      // Small timeout for smooth reveal after page loads
      const timer = setTimeout(() => {
        setVisible(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAcceptAll = () => {
    localStorage.setItem('udhbhava_cookie_consent', JSON.stringify({
      necessary: true,
      analytics: true,
      personalization: true,
      timestamp: new Date().toISOString()
    }));
    setVisible(false);
  };

  const handleEssentialOnly = () => {
    localStorage.setItem('udhbhava_cookie_consent', JSON.stringify({
      necessary: true,
      analytics: false,
      personalization: false,
      timestamp: new Date().toISOString()
    }));
    setVisible(false);
  };

  const handleSavePreferences = () => {
    localStorage.setItem('udhbhava_cookie_consent', JSON.stringify({
      ...preferences,
      necessary: true,
      timestamp: new Date().toISOString()
    }));
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside 
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 rounded-[18px] bg-white/95 dark:bg-[#18110D]/95 backdrop-blur-xl border border-[#E2D5C5] dark:border-[#3A2C23] shadow-2xl p-5 sm:p-6 transition-all duration-300 animate-slide-up"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[8px] bg-[#D94204]/10 text-[#D94204] dark:text-[#FA5A0F] flex items-center justify-center shrink-0">
            <Cookie className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#D94204] dark:text-[#FA5A0F]">
              Privacy & Experience
            </span>
            <h3 className="text-sm font-bold text-[#1C1410] dark:text-[#FBF5EC]">
              Cookie & Data Preferences
            </h3>
          </div>
        </div>

        <button
          onClick={handleEssentialOnly}
          className="p-1 rounded-full text-[#877568] hover:text-[#1C1410] dark:hover:text-white transition-colors"
          title="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-[#57483E] dark:text-[#D4C4B4] leading-relaxed mb-4">
        We use cookies to remember your event requirements, preserve dark/light theme preferences, and provide personalized venue recommendations across Karnataka.
      </p>

      {/* Expandable Preferences details */}
      {showPreferences && (
        <div className="mb-4 p-3.5 rounded-[12px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-semibold text-[#1C1410] dark:text-[#FBF5EC] block">Essential Cookies</span>
              <span className="text-[11px] text-[#877568]">Session security, draft planning & themes</span>
            </div>
            <span className="text-[10px] font-bold text-[#22C55E] uppercase">Always Active</span>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#E2D5C5] dark:border-[#3A2C23]">
            <div>
              <span className="font-semibold text-[#1C1410] dark:text-[#FBF5EC] block">Personalization</span>
              <span className="text-[11px] text-[#877568]">Remember chosen city, guest count &amp; event scope</span>
            </div>
            <input
              type="checkbox"
              checked={preferences.personalization}
              onChange={(e) => setPreferences({ ...preferences, personalization: e.target.checked })}
              className="accent-[#D94204] w-4 h-4 rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#E2D5C5] dark:border-[#3A2C23]">
            <div>
              <span className="font-semibold text-[#1C1410] dark:text-[#FBF5EC] block">Platform Analytics</span>
              <span className="text-[11px] text-[#877568]">Help us improve venue curation speed</span>
            </div>
            <input
              type="checkbox"
              checked={preferences.analytics}
              onChange={(e) => setPreferences({ ...preferences, analytics: e.target.checked })}
              className="accent-[#D94204] w-4 h-4 rounded cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Buttons Action Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-2">
        <button
          onClick={showPreferences ? handleSavePreferences : handleAcceptAll}
          className="w-full sm:flex-1 py-2.5 px-4 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] text-white text-xs font-semibold shadow-sm transition-all text-center active:scale-95"
        >
          {showPreferences ? "Save Choices" : "Accept All Cookies"}
        </button>

        <button
          onClick={handleEssentialOnly}
          className="w-full sm:flex-1 py-2.5 px-4 rounded-[10px] bg-transparent hover:bg-[#EAE0D2] dark:hover:bg-[#2C211B] text-[#57483E] dark:text-[#D4C4B4] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs font-semibold transition-all text-center"
        >
          Essential Only
        </button>
      </div>

      <div className="mt-2.5 text-center">
        <button
          type="button"
          onClick={() => setShowPreferences(!showPreferences)}
          className="text-[11px] text-[#877568] hover:text-[#D94204] dark:hover:text-[#FA5A0F] inline-flex items-center gap-1 transition-colors"
        >
          <span>{showPreferences ? "Hide preferences" : "Customize preferences"}</span>
          {showPreferences ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </div>
    </aside>
  );
}
