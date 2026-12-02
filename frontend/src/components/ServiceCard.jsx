import React from 'react';
import { ArrowRight, Star, MapPin, CheckCircle2 } from 'lucide-react';

export default function ServiceCard({ service, onExplore, onAddToPlan }) {
  return (
    <div className="group rounded-[16px] overflow-hidden bg-white dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] hover:border-[#7C3AED]/40 dark:hover:border-[#7C3AED]/50 transition-all duration-300 hover:shadow-lg flex flex-col justify-between">
      <div>
        {/* Image Container */}
        <div className="relative aspect-[16/10] overflow-hidden bg-[#F1F1EF] dark:bg-[#141118]">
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
            <span className="absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#7C3AED] text-white shadow-sm">
              {service.badge}
            </span>
          )}

          {/* Rating */}
          <div className="absolute top-3 right-3 px-2 py-1 rounded-md bg-white/95 dark:bg-[#0D0B10]/90 backdrop-blur-sm text-xs font-bold text-[#17151A] dark:text-[#FAF8FC] flex items-center gap-1 shadow-sm">
            <Star className="w-3.5 h-3.5 fill-[#D9A441] text-[#D9A441]" />
            <span>{service.rating}</span>
            <span className="text-[10px] text-[#85818A] font-normal">({service.reviews_count})</span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#7C3AED] dark:text-[#8B5CF6] mb-1">
            {service.category_slug.replace('-', ' ')}
          </div>

          <h3 className="text-lg font-bold text-[#17151A] dark:text-[#FAF8FC] font-display group-hover:text-[#7C3AED] dark:group-hover:text-[#8B5CF6] transition-colors line-clamp-1">
            {service.title}
          </h3>

          <div className="flex items-center gap-1 text-xs text-[#85818A] dark:text-[#96909C] mt-1 mb-3">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{service.location}</span>
          </div>

          <p className="text-xs md:text-sm text-[#57545C] dark:text-[#C8C2CE] line-clamp-2 leading-relaxed font-normal">
            {service.short_description}
          </p>
        </div>
      </div>

      {/* Footer / Pricing & CTA */}
      <div className="px-5 pb-5 pt-3 border-t border-[#F1F1EF] dark:border-[#211B28] flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase font-semibold text-[#85818A] dark:text-[#96909C] block">
            Starting from
          </span>
          <div className="text-sm font-bold text-[#17151A] dark:text-[#FAF8FC]">
            ₹{service.starting_price.toLocaleString('en-IN')}
            <span className="text-[11px] font-normal text-[#85818A] dark:text-[#96909C] ml-1">
              /{service.price_unit}
            </span>
          </div>
        </div>

        <button
          onClick={() => onExplore(service)}
          className="text-xs font-semibold px-3.5 py-2 rounded-[8px] bg-[#F7F5F2] dark:bg-[#211B28] hover:bg-[#7C3AED] hover:text-white dark:hover:bg-[#7C3AED] text-[#17151A] dark:text-[#FAF8FC] border border-[#E4E2DE] dark:border-[#302936] transition-all flex items-center gap-1.5"
        >
          <span>Explore</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
