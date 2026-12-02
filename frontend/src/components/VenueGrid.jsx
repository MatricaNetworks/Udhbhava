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

  const indianCities = [
    { label: "All Indian Cities", value: "all" },
    { label: "Bengaluru", value: "Bengaluru" },
    { label: "Mumbai", value: "Mumbai" },
    { label: "Delhi NCR", value: "Delhi NCR" },
    { label: "Jaipur", value: "Jaipur" },
    { label: "Goa", value: "Goa" },
    { label: "Hyderabad", value: "Hyderabad" },
    { label: "Kochi", value: "Kochi" },
  ];

  const filteredVenues = venues.filter(v => {
    const matchesType = filterType === 'all' || (v.ideal_for && v.ideal_for.includes(filterType));
    const matchesCity = filterCity === 'all' || (v.city && v.city.toLowerCase().includes(filterCity.toLowerCase()));
    return matchesType && matchesCity;
  });

  return (
    <section id="venues" className="py-16 md:py-24 bg-[#FAFAF8] dark:bg-[#141118] border-b border-[#E4E2DE] dark:border-[#302936] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-[#7C3AED] dark:text-[#8B5CF6] mb-2">
              <Building2 className="w-3.5 h-3.5" />
              <span>Pan-India Curated Spaces</span>
            </div>
            <h2 className="section-headline text-[#17151A] dark:text-[#FAF8FC] font-display">
              Find the perfect place
            </h2>
            <p className="text-base md:text-lg text-[#57545C] dark:text-[#C8C2CE] mt-2 max-w-xl">
              Beautiful venues across India — palatial forts in Rajasthan, sea-facing ballrooms in Mumbai, and serene backwater retreats in Kerala.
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
                    ? 'bg-[#7C3AED] text-white shadow-sm'
                    : 'bg-white dark:bg-[#1A1620] text-[#57545C] dark:text-[#C8C2CE] border border-[#E4E2DE] dark:border-[#302936] hover:bg-[#F1F1EF] dark:hover:bg-[#211B28]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* City Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-6 mb-4 scrollbar-none border-b border-[#E4E2DE] dark:border-[#302936]">
          <span className="text-xs font-bold uppercase text-[#85818A] dark:text-[#96909C] flex items-center gap-1 shrink-0 mr-2">
            <MapPin className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>City in India:</span>
          </span>
          {indianCities.map((c) => (
            <button
              key={c.value}
              onClick={() => setFilterCity(c.value)}
              className={`text-xs font-medium px-3 py-1 rounded-full transition-all whitespace-nowrap ${
                filterCity === c.value
                  ? 'bg-[#17151A] text-white dark:bg-white dark:text-[#17151A] shadow-xs'
                  : 'bg-white dark:bg-[#1A1620] text-[#57545C] dark:text-[#C8C2CE] border border-[#E4E2DE] dark:border-[#302936] hover:border-[#7C3AED]'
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
          <div className="text-center py-16 bg-white dark:bg-[#1A1620] rounded-[16px] border border-[#E4E2DE] dark:border-[#302936] p-8">
            <p className="text-sm font-semibold text-[#17151A] dark:text-[#FAF8FC]">
              No venues matching "{filterCity}" in this event category.
            </p>
            <p className="text-xs text-[#85818A] mt-1">
              Try switching to "All Indian Cities" or contact our concierge for off-market Indian estate reservations.
            </p>
            <button
              onClick={() => { setFilterCity('all'); setFilterType('all'); }}
              className="mt-4 px-4 py-2 rounded-[8px] bg-[#7C3AED] text-white text-xs font-semibold"
            >
              Show All Indian Venues
            </button>
          </div>
        )}

      </div>
    </section>
  );
}
