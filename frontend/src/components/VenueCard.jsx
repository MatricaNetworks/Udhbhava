import React from 'react';
import { Users, MapPin, ArrowRight, Star, Sparkles, Building2 } from 'lucide-react';

export default function VenueCard({ venue, onViewVenue }) {
  return (
    <div className="group rounded-[14px] overflow-hidden bg-[#FFFDF9] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] hover:border-[#D94204]/50 dark:hover:border-[#FA5A0F]/50 transition-all duration-300 hover:shadow-xl flex flex-col justify-between">
      <div>
        {/* Venue Image */}
        <div className="relative aspect-[16/11] overflow-hidden bg-[#EAE0D2] dark:bg-[#18110D]">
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
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-white/95 dark:bg-[#110C09]/90 backdrop-blur-sm text-xs font-bold text-[#1C1410] dark:text-[#FBF5EC] flex items-center gap-1 shadow-sm">
            <Star className="w-3.5 h-3.5 fill-[#C78A2B] text-[#C78A2B]" />
            <span>{venue.rating}</span>
            <span className="text-[10px] text-[#877568] font-normal">({venue.reviews_count})</span>
          </div>

          {/* Location pill */}
          <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-md text-[11px] font-medium text-white flex items-center gap-1">
            <MapPin className="w-3 h-3 text-[#E69A72]" />
            <span>{venue.location}</span>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#D94204] dark:text-[#FA5A0F] mb-1">
            {venue.venue_type}
          </div>

          <h3 className="text-xl font-bold text-[#1C1410] dark:text-[#FBF5EC] font-display group-hover:text-[#D94204] dark:group-hover:text-[#FA5A0F] transition-colors line-clamp-1">
            {venue.name}
          </h3>

          <div className="flex items-center gap-2 mt-2 mb-3 text-xs font-semibold text-[#57483E] dark:text-[#D4C4B4]">
            <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#F3EBE0] dark:bg-[#2C211B] border border-[#E2D5C5] dark:border-[#3A2C23]">
              <Users className="w-3.5 h-3.5 text-[#D94204]" />
              <span>{venue.capacity_text}</span>
            </div>
          </div>

          {/* Features pills */}
          <div className="flex flex-wrap gap-1.5 mb-2">
            {venue.features && venue.features.slice(0, 3).map((feat, idx) => (
              <span
                key={idx}
                className="text-[11px] px-2 py-0.5 rounded bg-[#EDE3D5] dark:bg-[#2C211B] text-[#57483E] dark:text-[#D4C4B4]"
              >
                {feat}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer / Inquiry & Action */}
      <div className="px-5 pb-5 pt-3 border-t border-[#EAE0D2] dark:border-[#2C211B] flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase font-semibold tracking-wider text-[#877568] dark:text-[#9E8B7C] block">
            Availability &amp; Tariff
          </span>
          <div className="text-sm font-bold text-[#1C1410] dark:text-[#FBF5EC]">
            Quote on Request
          </div>
        </div>

        <button
          onClick={() => onViewVenue(venue)}
          className="text-xs font-semibold px-4 py-2 rounded-[8px] bg-[#D94204] hover:bg-[#B53402] text-white shadow-sm transition-all flex items-center gap-1.5 active:scale-95"
        >
          <span>View Venue</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
