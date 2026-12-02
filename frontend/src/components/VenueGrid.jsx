import React, { useState } from 'react';
import VenueCard from './VenueCard';
import { Building2, Sparkles, Filter, MapPin } from 'lucide-react';

export default function VenueGrid({ venues = [], onViewVenue }) {
  const [filterType, setFilterType] = useState('all');
  const [filterCity, setFilterCity] = useState('all');

  const filterOptions = [
    { label: "All Events", value: "all" },
    { label: "Weddings & Receptions", value: "wedding" },
    { label: "Corporate & Summits", value: "corporate" },
    { label: "Cocktails & Parties", value: "party" },
  ];

  const karnatakaCities = [
    { label: "All Karnataka Cities", value: "all" },
    { label: "Bengaluru", value: "Bengaluru" },
    { label: "Mysuru", value: "Mysuru" },
    { label: "Coorg", value: "Coorg" },
    { label: "Mangaluru", value: "Mangaluru" },
    { label: "Hubballi", value: "Hubballi" },
    { label: "Hampi", value: "Hampi" },
    { label: "Kabini", value: "Kabini" },
  ];

  const filteredVenues = venues.filter(v => {
    const matchesType = filterType === 'all' || (v.ideal_for && v.ideal_for.includes(filterType));
    const matchesCity = filterCity === 'all' || (v.city && v.city.toLowerCase().includes(filterCity.toLowerCase()));
    return matchesType && matchesCity;
  });

  return (
    <section id="venues" className="py-16 md:py-24 bg-[#F3EBE0] dark:bg-[#18110D] border-b border-[#E2D5C5] dark:border-[#3A2C23] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 text-[11px] font-bold tracking-[0.22em] uppercase text-[#D94204] dark:text-[#FA5A0F] mb-3">
              <span className="w-8 h-[1.5px] bg-[#D94204] dark:bg-[#FA5A0F]" />
              <span>03 — Curated Karnataka Estates</span>
            </div>
            <h2 className="section-headline text-[#1C1410] dark:text-[#FBF5EC]">
              Find the <span className="italic text-[#D94204] dark:text-[#FA5A0F]">perfect place</span>
            </h2>
            <p className="text-base md:text-lg text-[#57483E] dark:text-[#D4C4B4] mt-2 max-w-xl">
              Royal heritage venues in Mysuru, garden estates in Bengaluru, misty coffee retreats in Coorg, and coastal ballrooms in Mangaluru.
            </p>
          </div>

          {/* Event Filter Pills */}
          <div className="flex items-center gap-2 mt-6 md:mt-0 overflow-x-auto pb-2 scrollbar-none">
            {filterOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFilterType(opt.value)}
                className={`text-xs md:text-sm font-semibold px-3.5 py-1.5 rounded-[8px] transition-all whitespace-nowrap ${
                  filterType === opt.value
                    ? 'bg-[#D94204] text-white shadow-sm'
                    : 'bg-white dark:bg-[#221914] text-[#57483E] dark:text-[#D4C4B4] border border-[#E2D5C5] dark:border-[#3A2C23] hover:bg-[#EAE0D2] dark:hover:bg-[#2C211B]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* City Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-6 mb-4 scrollbar-none border-b border-[#E2D5C5] dark:border-[#3A2C23]">
          <span className="text-xs font-bold uppercase text-[#877568] dark:text-[#9E8B7C] flex items-center gap-1 shrink-0 mr-2">
            <MapPin className="w-3.5 h-3.5 text-[#D94204]" />
            <span>City in Karnataka:</span>
          </span>
          {karnatakaCities.map((c) => (
            <button
              key={c.value}
              onClick={() => setFilterCity(c.value)}
              className={`text-xs font-medium px-3 py-1 rounded-full transition-all whitespace-nowrap ${
                filterCity === c.value
                  ? 'bg-[#1C1410] text-white dark:bg-white dark:text-[#1C1410] shadow-xs'
                  : 'bg-white dark:bg-[#221914] text-[#57483E] dark:text-[#D4C4B4] border border-[#E2D5C5] dark:border-[#3A2C23] hover:border-[#D94204]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Venues Grid */}
        {filteredVenues.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredVenues.map((venue) => (
              <VenueCard
                key={venue.id}
                venue={venue}
                onViewVenue={onViewVenue}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white dark:bg-[#221914] rounded-[16px] border border-[#E2D5C5] dark:border-[#3A2C23] p-8">
            <p className="text-sm font-semibold text-[#1C1410] dark:text-[#FBF5EC]">
              No venues matching "{filterCity}" in this event category.
            </p>
            <p className="text-xs text-[#877568] mt-1">
              Try switching to &ldquo;All Karnataka Cities&rdquo; or contact our office for custom venue scouting across Karnataka.
            </p>
            <button
              onClick={() => { setFilterCity('all'); setFilterType('all'); }}
              className="mt-4 px-4 py-2 rounded-[8px] bg-[#D94204] text-white text-xs font-semibold"
            >
              Show All Karnataka Venues
            </button>
          </div>
        )}

      </div>
    </section>
  );
}
