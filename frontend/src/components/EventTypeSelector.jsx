import React from 'react';
import { ArrowUpRight } from 'lucide-react';

const FALLBACK_EVENT_IMAGE = 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80';

export default function EventTypeSelector({ eventTypes = [], onSelectEvent }) {
  const getCardClasses = (slug, gridSize) => {
    switch (gridSize) {
      case 'large':
        return 'md:col-span-2 md:row-span-2 min-h-[360px] md:min-h-[470px]';
      case 'medium':
        return 'md:col-span-2 min-h-[260px] md:min-h-[290px]';
      case 'small':
      default:
        return 'md:col-span-1 min-h-[235px] md:min-h-[255px]';
    }
  };

  return (
    <section id="event-types" className="py-18 md:py-26 bg-[#F3EBE0] dark:bg-[#18110D] border-b border-[#E2D5C5] dark:border-[#3A2C23] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Editorial Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 md:mb-14 pb-6 border-b border-[#E2D5C5] dark:border-[#3A2C23]">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 text-[11px] font-bold tracking-[0.22em] uppercase text-[#D94204] dark:text-[#FA5A0F] mb-3">
              <span className="w-8 h-[1.5px] bg-[#D94204] dark:bg-[#FA5A0F]" />
              <span>01 — Occasion Directory</span>
            </div>
            <h2 className="section-headline text-[#1C1410] dark:text-[#FBF5EC]">
              Choose your <span className="italic text-[#D94204] dark:text-[#FA5A0F]">occasion</span>
            </h2>
            <p className="text-base md:text-lg text-[#57483E] dark:text-[#D4C4B4] mt-2.5">
              Select what you are gathering for. We assemble the estates, culinary houses, and production specialists tailored to it.
            </p>
          </div>
          <div className="mt-4 md:mt-0 text-xs font-semibold tracking-[0.14em] uppercase text-[#57483E] dark:text-[#D4C4B4] flex items-center gap-2">
            <span>Tailored brief on selection</span>
            <span className="text-[#D94204] dark:text-[#FA5A0F] text-base">→</span>
          </div>
        </div>

        {/* Asymmetrical Editorial Plate Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5 md:gap-6">
          {eventTypes.map((item, index) => {
            const isLarge = item.grid_size === 'large';
            const isMedium = item.grid_size === 'medium';
            const indexFormatted = String(index + 1).padStart(2, '0');

            return (
              <div
                key={item.slug}
                onClick={() => onSelectEvent(item.slug)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectEvent(item.slug);
                  }
                }}
                className={`group relative rounded-[14px] overflow-hidden cursor-pointer shadow-sm hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-[#DFCEB9] dark:border-[#3A2C23] ${getCardClasses(item.slug, item.grid_size)}`}
              >
                <img
                  src={item.image_url}
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_EVENT_IMAGE;
                  }}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />

                {/* Warm Smoked Obsidian Scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#110C09]/95 via-[#110C09]/35 to-[#110C09]/10 transition-opacity" />

                <div className="absolute inset-0 p-5 md:p-6 flex flex-col justify-between text-white">

                  {/* Top Index & Arrow */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10.5px] font-mono font-bold px-2.5 py-0.5 rounded bg-[#110C09]/65 backdrop-blur-md text-[#FAF5EE] border border-white/15">
                        {indexFormatted}
                      </span>
                      {item.typical_guest_range && (
                        <span className="text-[10px] font-medium tracking-wider uppercase px-2.5 py-0.5 rounded bg-[#110C09]/55 backdrop-blur-md text-[#FAF5EE]/90 border border-white/10">
                          {item.typical_guest_range}
                        </span>
                      )}
                    </div>

                    <div className="w-9 h-9 rounded-full bg-[#FAF5EE]/15 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-all duration-300 group-hover:bg-[#D94204] group-hover:border-[#D94204] group-hover:rotate-45">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Bottom Plate Caption */}
                  <div className="space-y-1.5 p-3.5 rounded-[10px] bg-[#110C09]/45 backdrop-blur-sm border border-white/10">
                    <h3 className={`font-semibold font-display tracking-tight text-[#FBF5EC] leading-tight ${isLarge ? 'text-3xl md:text-4xl' : isMedium ? 'text-2xl md:text-3xl' : 'text-xl md:text-2xl'}`}>
                      {item.name}
                    </h3>

                    <p className="text-xs md:text-[13px] text-[#FAF5EE]/80 line-clamp-2 font-normal leading-relaxed">
                      {item.tagline || item.description}
                    </p>

                    <div className="pt-2 text-[11px] text-[#E4B35A] font-semibold flex items-center justify-between border-t border-white/10 mt-1.5">
                      <span className="uppercase tracking-wider text-[10px] text-[#FAF5EE]/75">Bespoke Proposal</span>
                      <span>Custom Quote →</span>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
