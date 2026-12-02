import React, { useState, useEffect } from 'react';
import { Search, X, Calendar, Sparkles, Building2, Layers, ArrowRight } from 'lucide-react';

export default function SearchModal({ isOpen, onClose, onSelectResult }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setResults(null);
      return;
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!query.trim()) {
      setResults(null);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.results);
        }
      } catch (err) {
        console.error("Search error", err);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-start justify-center pt-20 p-4">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#18110D] rounded-[20px] shadow-2xl border border-[#E2D5C5] dark:border-[#3A2C23] overflow-hidden">
        
        {/* Search Input Bar */}
        <div className="p-4 border-b border-[#E2D5C5] dark:border-[#3A2C23] flex items-center gap-3">
          <Search className="w-5 h-5 text-[#877568] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events (e.g. Wedding, Birthday), services (Catering, DJ), or venues..."
            className="w-full bg-transparent text-sm sm:text-base text-[#1C1410] dark:text-[#FBF5EC] placeholder-[#877568] outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-full text-[#877568] hover:text-[#1C1410] dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs font-semibold px-2.5 py-1 rounded bg-[#EAE0D2] dark:bg-[#2C211B] text-[#57483E] dark:text-[#D4C4B4]"
          >
            ESC
          </button>
        </div>

        {/* Results Area */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
          {loading && (
            <div className="text-center py-8 text-xs text-[#877568]">
              Searching catalog...
            </div>
          )}

          {!loading && !results && !query && (
            <div className="py-8 text-center space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#877568]">
                Quick suggestions
              </span>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                {['Wedding', 'Birthday', 'Corporate Conference', 'Catering', 'Photography', 'Grand Pavilion'].map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="text-xs px-3 py-1.5 rounded-full bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-[#57483E] dark:text-[#D4C4B4] hover:border-[#D94204]"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!loading && results && (
            <div className="space-y-4">
              {/* Event Types */}
              {results.events && results.events.length > 0 && (
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#D94204] dark:text-[#FA5A0F] block mb-2 px-2">
                    Event Categories ({results.events.length})
                  </span>
                  <div className="space-y-1">
                    {results.events.map((ev) => (
                      <button
                        key={ev.slug}
                        onClick={() => {
                          onClose();
                          onSelectResult('event', ev);
                        }}
                        className="w-full text-left p-3 rounded-[10px] hover:bg-[#F3EBE0] dark:hover:bg-[#221914] flex items-center justify-between group transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-[8px] bg-[#D94204]/10 text-[#D94204] flex items-center justify-center">
                            <Sparkles className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-[#1C1410] dark:text-[#FBF5EC]">{ev.title}</div>
                            <div className="text-xs text-[#877568] line-clamp-1">{ev.subtitle}</div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#877568] group-hover:text-[#D94204] transition-colors" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Venues */}
              {results.venues && results.venues.length > 0 && (
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#D94204] dark:text-[#FA5A0F] block mb-2 px-2">
                    Venues ({results.venues.length})
                  </span>
                  <div className="space-y-1">
                    {results.venues.map((v) => (
                      <button
                        key={v.id}
                        onClick={() => {
                          onClose();
                          onSelectResult('venue', v);
                        }}
                        className="w-full text-left p-3 rounded-[10px] hover:bg-[#F3EBE0] dark:hover:bg-[#221914] flex items-center justify-between group transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-[8px] bg-[#C78A2B]/10 text-[#C78A2B] flex items-center justify-center">
                            <Building2 className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-[#1C1410] dark:text-[#FBF5EC]">{v.title}</div>
                            <div className="text-xs text-[#877568]">{v.subtitle}</div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#877568] group-hover:text-[#D94204] transition-colors" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Services */}
              {results.services && results.services.length > 0 && (
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#D94204] dark:text-[#FA5A0F] block mb-2 px-2">
                    Services & Specialists ({results.services.length})
                  </span>
                  <div className="space-y-1">
                    {results.services.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          onClose();
                          onSelectResult('service', s);
                        }}
                        className="w-full text-left p-3 rounded-[10px] hover:bg-[#F3EBE0] dark:hover:bg-[#221914] flex items-center justify-between group transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-[8px] bg-[#22C55E]/10 text-[#22C55E] flex items-center justify-center">
                            <Layers className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-[#1C1410] dark:text-[#FBF5EC]">{s.title}</div>
                            <div className="text-xs text-[#877568]">{s.subtitle}</div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#877568] group-hover:text-[#D94204] transition-colors" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.events.length === 0 && results.venues.length === 0 && results.services.length === 0 && (
                <div className="py-8 text-center text-xs text-[#877568]">
                  No exact matches found for "{query}". Try browsing our categories or asking our concierge.
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
