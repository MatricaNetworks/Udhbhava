import React from 'react';
import { 
  X, 
  MapPin, 
  Star, 
  Check, 
  Sparkles, 
  ArrowRight,
  ArrowUpRight,
  ShieldCheck 
} from 'lucide-react';
import { buildQuoteWhatsAppUrl } from '../utils/contact';

export default function ServiceDetailModal({ service, onClose, onBookService }) {
  if (!service) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#18110D] rounded-[20px] shadow-2xl border border-[#E2D5C5] dark:border-[#3A2C23] overflow-hidden transition-all my-8">
        
        {/* Image & Header */}
        <div className="relative h-60 sm:h-72 w-full overflow-hidden bg-[#221914]">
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
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#C78A2B]">
              {service.category_slug.replace('-', ' ')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-white">
              {service.title}
            </h2>
            <div className="flex items-center gap-2 text-xs text-white/80 mt-1">
              <span>By {service.provider_name}</span> · 
              <MapPin className="w-3.5 h-3.5 text-[#E69A72]" />
              <span>{service.location}</span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Metrics */}
          <div className="grid grid-cols-2 gap-4 p-4 rounded-[12px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23]">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#877568] dark:text-[#9E8B7C] block">
                Pricing
              </span>
              <span className="text-base sm:text-lg font-bold text-[#D94204] dark:text-[#FA5A0F]">
                Custom Quote
                <span className="text-xs font-normal text-[#877568] block">Shared on consultation</span>
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#877568] dark:text-[#9E8B7C] block">
                Client Rating
              </span>
              <div className="flex items-center gap-1 text-base sm:text-lg font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                <Star className="w-4 h-4 fill-[#C78A2B] text-[#C78A2B]" />
                <span>{service.rating}</span>
                <span className="text-xs font-normal text-[#877568]">({service.reviews_count} verified reviews)</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-2">
              Service Overview
            </h3>
            <p className="text-sm text-[#57483E] dark:text-[#D4C4B4] leading-relaxed">
              {service.full_description || service.short_description}
            </p>
          </div>

          {/* Inclusions */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-3">
              What's Included in This Service
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {service.features && service.features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs font-medium text-[#1C1410] dark:text-[#FBF5EC]">
                  <div className="w-4 h-4 rounded-full bg-[#D94204]/10 text-[#D94204] dark:text-[#FA5A0F] flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5" />
                  </div>
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Action */}
          <div className="pt-4 border-t border-[#E2D5C5] dark:border-[#3A2C23] flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-[#877568] dark:text-[#9E8B7C] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#22C55E] shrink-0" />
              <span>Verified partner with custom quotation</span>
            </div>

            <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              <button
                onClick={() => {
                  onClose();
                  onBookService(service);
                }}
                className="h-11 px-5 rounded-[10px] border border-[#E2D5C5] dark:border-[#3A2C23] bg-[#FFFDF9] dark:bg-[#221914] hover:bg-[#F3EBE0] dark:hover:bg-[#2C211B] text-[#1C1410] dark:text-[#FBF5EC] text-xs font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <span>Add to Event Plan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <a
                href={buildQuoteWhatsAppUrl({
                  subject: `Service Quote — ${service.title}`,
                  location: service.location,
                  services: [service.category_slug ? service.category_slug.replace('-', ' ') : service.title],
                  specialNotes: `Requested service: ${service.title} by ${service.provider_name}`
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
