import React from 'react';
import { 
  X, 
  MapPin, 
  Star, 
  Check, 
  Sparkles, 
  ArrowRight,
  ShieldCheck 
} from 'lucide-react';

export default function ServiceDetailModal({ service, onClose, onBookService }) {
  if (!service) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#141118] rounded-[20px] shadow-2xl border border-[#E4E2DE] dark:border-[#302936] overflow-hidden transition-all my-8">
        
        {/* Image & Header */}
        <div className="relative h-60 sm:h-72 w-full overflow-hidden bg-[#1A1620]">
          <img
            src={service.image_url}
            alt={service.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80';
            }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-black/50 text-white hover:bg-black/70 backdrop-blur-md transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-6 right-6 text-white">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#D9A441]">
              {service.category_slug.replace('-', ' ')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-white">
              {service.title}
            </h2>
            <div className="flex items-center gap-2 text-xs text-white/80 mt-1">
              <span>By {service.provider_name}</span> · 
              <MapPin className="w-3.5 h-3.5 text-[#E8A0A8]" />
              <span>{service.location}</span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Metrics */}
          <div className="grid grid-cols-2 gap-4 p-4 rounded-[12px] bg-[#FAFAF8] dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936]">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#85818A] dark:text-[#96909C] block">
                Starting Rate
              </span>
              <span className="text-base sm:text-lg font-bold text-[#7C3AED] dark:text-[#8B5CF6]">
                ₹{service.starting_price.toLocaleString('en-IN')}
                <span className="text-xs font-normal text-[#85818A] ml-1">/{service.price_unit}</span>
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#85818A] dark:text-[#96909C] block">
                Client Rating
              </span>
              <div className="flex items-center gap-1 text-base sm:text-lg font-bold text-[#17151A] dark:text-[#FAF8FC]">
                <Star className="w-4 h-4 fill-[#D9A441] text-[#D9A441]" />
                <span>{service.rating}</span>
                <span className="text-xs font-normal text-[#85818A]">({service.reviews_count} verified reviews)</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-2">
              Service Overview
            </h3>
            <p className="text-sm text-[#57545C] dark:text-[#C8C2CE] leading-relaxed">
              {service.full_description || service.short_description}
            </p>
          </div>

          {/* Inclusions */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-3">
              What's Included in This Service
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {service.features && service.features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs font-medium text-[#17151A] dark:text-[#FAF8FC]">
                  <div className="w-4 h-4 rounded-full bg-[#7C3AED]/10 text-[#7C3AED] dark:text-[#8B5CF6] flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5" />
                  </div>
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Action */}
          <div className="pt-4 border-t border-[#E4E2DE] dark:border-[#302936] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-[#85818A] dark:text-[#96909C] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
              <span>Verified partner with quality SLA guarantee</span>
            </div>

            <button
              onClick={() => {
                onClose();
                onBookService(service);
              }}
              className="w-full sm:w-auto h-11 px-7 rounded-[10px] bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <span>Add to Event Plan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
