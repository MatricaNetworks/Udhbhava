import React from 'react';
import { Users, MapPin, ArrowRight, Star, Sparkles, Building2 } from 'lucide-react';

export default function VenueCard({ venue, onViewVenue }) {
  return (
    <div className="group rounded-[16px] overflow-hidden bg-white dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] hover:border-[#7C3AED]/40 dark:hover:border-[#7C3AED]/50 transition-all duration-300 hover:shadow-xl flex flex-col justify-between">
      <div>
        {/* Venue Image */}
        <div className="relative aspect-[16/11] overflow-hidden bg-[#F1F1EF] dark:bg-[#141118]">
          <img
            src={venue.image_url}
            alt={venue.name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80';
            }}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />

          {/* Rating Badge */}
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-white/95 dark:bg-[#0D0B10]/90 backdrop-blur-sm text-xs font-bold text-[#17151A] dark:text-[#FAF8FC] flex items-center gap-1 shadow-sm">
            <Star className="w-3.5 h-3.5 fill-[#D9A441] text-[#D9A441]" />
            <span>{venue.rating}</span>
            <span className="text-[10px] text-[#85818A] font-normal">({venue.reviews_count})</span>
          </div>

          {/* Location pill */}
          <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-md text-[11px] font-medium text-white flex items-center gap-1">
            <MapPin className="w-3 h-3 text-[#E8A0A8]" />
            <span>{venue.location}</span>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#7C3AED] dark:text-[#8B5CF6] mb-1">
            {venue.venue_type}
          </div>

          <h3 className="text-xl font-bold text-[#17151A] dark:text-[#FAF8FC] font-display group-hover:text-[#7C3AED] dark:group-hover:text-[#8B5CF6] transition-colors line-clamp-1">
            {venue.name}
          </h3>

          <div className="flex items-center gap-2 mt-2 mb-3 text-xs font-semibold text-[#57545C] dark:text-[#C8C2CE]">
            <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#FAFAF8] dark:bg-[#211B28] border border-[#E4E2DE] dark:border-[#302936]">
              <Users className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>{venue.capacity_text}</span>
            </div>
          </div>

          {/* Features pills */}
          <div className="flex flex-wrap gap-1.5 mb-2">
            {venue.features && venue.features.slice(0, 3).map((feat, idx) => (
              <span
                key={idx}
                className="text-[11px] px-2 py-0.5 rounded bg-[#F7F5F2] dark:bg-[#211B28] text-[#57545C] dark:text-[#C8C2CE]"
              >
                {feat}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer / Price & Action */}
      <div className="px-5 pb-5 pt-3 border-t border-[#F1F1EF] dark:border-[#211B28] flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase font-semibold text-[#85818A] dark:text-[#96909C] block">
            Rental Rate
          </span>
          <div className="text-sm font-bold text-[#17151A] dark:text-[#FAF8FC]">
            ₹{venue.starting_price.toLocaleString('en-IN')}
            <span className="text-[11px] font-normal text-[#85818A] dark:text-[#96909C] ml-1">
              /{venue.price_unit}
            </span>
          </div>
        </div>

        <button
          onClick={() => onViewVenue(venue)}
          className="text-xs font-semibold px-4 py-2 rounded-[8px] bg-[#7C3AED] hover:bg-[#6D28D9] text-white shadow-sm transition-all flex items-center gap-1.5 active:scale-95"
        >
          <span>View Venue</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
