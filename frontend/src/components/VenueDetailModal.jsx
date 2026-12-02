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
  ArrowUpRight,
  ShieldCheck 
} from 'lucide-react';
import { buildQuoteWhatsAppUrl } from '../utils/contact';

export default function VenueDetailModal({ venue, onClose, onRequestVenueBooking }) {
  if (!venue) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-3xl bg-white dark:bg-[#18110D] rounded-[20px] shadow-2xl border border-[#E2D5C5] dark:border-[#3A2C23] overflow-hidden transition-all my-8">
        
        {/* Top Image Banner */}
        <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-[#221914]">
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
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#C78A2B]">
              {venue.venue_type}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-white">
              {venue.name}
            </h2>
            <div className="flex items-center gap-2 text-xs text-white/80 mt-1">
              <MapPin className="w-3.5 h-3.5 text-[#E69A72]" />
              <span>{venue.location}</span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-4 p-4 rounded-[12px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23]">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#877568] dark:text-[#9E8B7C] block">
                Capacity
              </span>
              <span className="text-sm sm:text-base font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                {venue.capacity_text}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#877568] dark:text-[#9E8B7C] block">
                Tariff
              </span>
              <span className="text-sm sm:text-base font-bold text-[#D94204] dark:text-[#FA5A0F]">
                Custom Quote
                <span className="text-[11px] font-normal text-[#877568] block">On consultation</span>
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#877568] dark:text-[#9E8B7C] block">
                Verified Rating
              </span>
              <div className="flex items-center gap-1 text-sm sm:text-base font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                <Star className="w-4 h-4 fill-[#C78A2B] text-[#C78A2B]" />
                <span>{venue.rating}</span>
                <span className="text-xs font-normal text-[#877568]">({venue.reviews_count})</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-2">
              About the Venue
            </h3>
            <p className="text-sm text-[#57483E] dark:text-[#D4C4B4] leading-relaxed">
              {venue.description}
            </p>
          </div>

          {/* Key Amenities & Inclusions */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-3">
              Included Amenities & Infrastructure
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {venue.features && venue.features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs font-medium text-[#1C1410] dark:text-[#FBF5EC]">
                  <div className="w-4 h-4 rounded-full bg-[#D94204]/10 text-[#D94204] dark:text-[#FA5A0F] flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5" />
                  </div>
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Ideal Celebrations */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-2">
              Ideal Celebrations
            </h3>
            <div className="flex flex-wrap gap-2">
              {venue.ideal_for && venue.ideal_for.map((ideal, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-[8px] bg-[#EDE3D5] dark:bg-[#2C211B] text-xs font-medium text-[#D94204] dark:text-[#FA5A0F] border border-[#E2D5C5] dark:border-[#3A2C23] capitalize"
                >
                  {ideal.replace('-', ' ')}
                </span>
              ))}
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-4 border-t border-[#E2D5C5] dark:border-[#3A2C23] flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-[#877568] dark:text-[#9E8B7C] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#22C55E] shrink-0" />
              <span>Direct venue consultation &amp; custom quotation</span>
            </div>

            <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              <button
                onClick={() => {
                  onClose();
                  onRequestVenueBooking(venue);
                }}
                className="h-11 px-5 rounded-[10px] border border-[#E2D5C5] dark:border-[#3A2C23] bg-[#FFFDF9] dark:bg-[#221914] hover:bg-[#F3EBE0] dark:hover:bg-[#2C211B] text-[#1C1410] dark:text-[#FBF5EC] text-xs font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <span>Add to Event Plan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <a
                href={buildQuoteWhatsAppUrl({
                  subject: `Venue Quote — ${venue.name}`,
                  location: venue.location,
                  venuePreference: `${venue.name} (${venue.venue_type}, ${venue.capacity_text})`
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 px-6 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] text-white text-xs font-semibold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap"
              >
                <span>Request Quote</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
