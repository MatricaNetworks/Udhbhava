import React from 'react';
import { ArrowRight, Star, MapPin, CheckCircle2 } from 'lucide-react';

export default function ServiceCard({ service, onExplore, onAddToPlan }) {
  return (
    <div className="group rounded-[14px] overflow-hidden bg-[#FFFDF9] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] hover:border-[#D94204]/50 dark:hover:border-[#FA5A0F]/50 transition-all duration-300 hover:shadow-lg flex flex-col justify-between">
      <div>
        {/* Image Container */}
        <div className="relative aspect-[16/10] overflow-hidden bg-[#EAE0D2] dark:bg-[#18110D]">
          <img
            src={service.image_url}
            alt={service.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80';
            }}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />

          {/* Badge */}
          {service.badge && (
            <span className="absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#D94204] text-white shadow-sm">
              {service.badge}
            </span>
          )}

          {/* Rating */}
          <div className="absolute top-3 right-3 px-2 py-1 rounded-md bg-white/95 dark:bg-[#110C09]/90 backdrop-blur-sm text-xs font-bold text-[#1C1410] dark:text-[#FBF5EC] flex items-center gap-1 shadow-sm">
            <Star className="w-3.5 h-3.5 fill-[#C78A2B] text-[#C78A2B]" />
            <span>{service.rating}</span>
            <span className="text-[10px] text-[#877568] font-normal">({service.reviews_count})</span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#D94204] dark:text-[#FA5A0F] mb-1">
            {service.category_slug.replace('-', ' ')}
          </div>

          <h3 className="text-lg font-bold text-[#1C1410] dark:text-[#FBF5EC] font-display group-hover:text-[#D94204] dark:group-hover:text-[#FA5A0F] transition-colors line-clamp-1">
            {service.title}
          </h3>

          <div className="flex items-center gap-1 text-xs text-[#877568] dark:text-[#9E8B7C] mt-1 mb-3">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{service.location}</span>
          </div>

          <p className="text-xs md:text-sm text-[#57483E] dark:text-[#D4C4B4] line-clamp-2 leading-relaxed font-normal">
            {service.short_description}
          </p>
        </div>
      </div>

      {/* Footer / Inquiry & CTA */}
      <div className="px-5 pb-5 pt-3 border-t border-[#EAE0D2] dark:border-[#2C211B] flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase font-semibold tracking-wider text-[#877568] dark:text-[#9E8B7C] block">
            Pricing
          </span>
          <div className="text-sm font-bold text-[#1C1410] dark:text-[#FBF5EC]">
            Custom Quote
            <span className="text-[11px] font-normal text-[#877568] dark:text-[#9E8B7C] block leading-tight">
              Tailored to event
            </span>
          </div>
        </div>

        <button
          onClick={() => onExplore(service)}
          className="text-xs font-semibold px-3.5 py-2 rounded-[8px] bg-[#EDE3D5] dark:bg-[#2C211B] hover:bg-[#D94204] hover:text-white dark:hover:bg-[#D94204] text-[#1C1410] dark:text-[#FBF5EC] border border-[#E2D5C5] dark:border-[#3A2C23] transition-all flex items-center gap-1.5"
        >
          <span>Explore</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
