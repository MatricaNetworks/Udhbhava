import React from 'react';
import { 
  X, 
  MapPin, 
  Users, 
  Star, 
  Check, 
  Building2, 
  Calendar, 
  ArrowRight,
  ShieldCheck 
} from 'lucide-react';

export default function VenueDetailModal({ venue, onClose, onRequestVenueBooking }) {
  if (!venue) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-3xl bg-white dark:bg-[#141118] rounded-[20px] shadow-2xl border border-[#E4E2DE] dark:border-[#302936] overflow-hidden transition-all my-8">
        
        {/* Top Image Banner */}
        <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-[#1A1620]">
          <img
            src={venue.image_url}
            alt={venue.name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80';
            }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-black/50 text-white hover:bg-black/70 backdrop-blur-md transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-6 right-6 text-white">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#D9A441]">
              {venue.venue_type}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-white">
              {venue.name}
            </h2>
            <div className="flex items-center gap-2 text-xs text-white/80 mt-1">
              <MapPin className="w-3.5 h-3.5 text-[#E8A0A8]" />
              <span>{venue.location}</span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-4 p-4 rounded-[12px] bg-[#FAFAF8] dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936]">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#85818A] dark:text-[#96909C] block">
                Capacity
              </span>
              <span className="text-sm sm:text-base font-bold text-[#17151A] dark:text-[#FAF8FC]">
                {venue.capacity_text}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#85818A] dark:text-[#96909C] block">
                Rental Rate
              </span>
              <span className="text-sm sm:text-base font-bold text-[#7C3AED] dark:text-[#8B5CF6]">
                ₹{venue.starting_price.toLocaleString('en-IN')}
                <span className="text-xs font-normal text-[#85818A] ml-0.5">/{venue.price_unit}</span>
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#85818A] dark:text-[#96909C] block">
                Verified Rating
              </span>
              <div className="flex items-center gap-1 text-sm sm:text-base font-bold text-[#17151A] dark:text-[#FAF8FC]">
                <Star className="w-4 h-4 fill-[#D9A441] text-[#D9A441]" />
                <span>{venue.rating}</span>
                <span className="text-xs font-normal text-[#85818A]">({venue.reviews_count})</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-2">
              About the Venue
            </h3>
            <p className="text-sm text-[#57545C] dark:text-[#C8C2CE] leading-relaxed">
              {venue.description}
            </p>
          </div>

          {/* Key Amenities & Inclusions */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-3">
              Included Amenities & Infrastructure
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {venue.features && venue.features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs font-medium text-[#17151A] dark:text-[#FAF8FC]">
                  <div className="w-4 h-4 rounded-full bg-[#7C3AED]/10 text-[#7C3AED] dark:text-[#8B5CF6] flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5" />
                  </div>
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Ideal Celebrations */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-2">
              Ideal Celebrations
            </h3>
            <div className="flex flex-wrap gap-2">
              {venue.ideal_for && venue.ideal_for.map((ideal, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-[8px] bg-[#F7F5F2] dark:bg-[#211B28] text-xs font-medium text-[#7C3AED] dark:text-[#8B5CF6] border border-[#E4E2DE] dark:border-[#302936] capitalize"
                >
                  {ideal.replace('-', ' ')}
                </span>
              ))}
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-4 border-t border-[#E4E2DE] dark:border-[#302936] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-[#85818A] dark:text-[#96909C] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
              <span>Direct venue reservation with guaranteed date holding</span>
            </div>

            <button
              onClick={() => {
                onClose();
                onRequestVenueBooking(venue);
              }}
              className="w-full sm:w-auto h-11 px-7 rounded-[10px] bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <span>Book / Request This Venue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
