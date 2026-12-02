import React from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';

const FALLBACK_EVENT_IMAGE = 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80';

export default function EventTypeSelector({ eventTypes = [], onSelectEvent }) {
  // Map grid sizing classes based on design requirement (Section 19: Mixed sophisticated grid)
  const getCardClasses = (slug, gridSize) => {
    switch (gridSize) {
      case 'large':
        return 'md:col-span-2 md:row-span-2 min-h-[360px] md:min-h-[460px]';
      case 'medium':
        return 'md:col-span-2 min-h-[260px] md:min-h-[290px]';
      case 'small':
      default:
        return 'md:col-span-1 min-h-[230px] md:min-h-[250px]';
    }
  };

  return (
    <section id="event-types" className="py-16 md:py-24 bg-[#FAFAF8] dark:bg-[#141118] border-b border-[#E4E2DE] dark:border-[#302936] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-14">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-[#7C3AED] dark:text-[#8B5CF6] mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Step 01: Core Selection</span>
            </div>
            <h2 className="section-headline text-[#17151A] dark:text-[#FAF8FC] font-display">
              Choose your event
            </h2>
            <p className="text-base md:text-lg text-[#57545C] dark:text-[#C8C2CE] mt-2">
              Select what you are celebrating. We will assemble the exact venues, culinary artists, and specialists for it.
            </p>
          </div>
          <div className="mt-4 md:mt-0 text-xs md:text-sm font-semibold text-[#7C3AED] dark:text-[#8B5CF6] flex items-center gap-1.5">
            <span>Instant customized planning on selection</span>
            <span className="text-base">→</span>
          </div>
        </div>

        {/* Sophisticated Mixed Asymmetrical Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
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
                className={`group relative rounded-[18px] overflow-hidden cursor-pointer shadow-sm hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1.5 border border-[#E4E2DE] dark:border-[#302936] ${getCardClasses(item.slug, item.grid_size)}`}
              >
                {/* Background Image with slight zoom on hover */}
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

                {/* Refined gradient overlay for text legibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D0B10]/95 via-[#0D0B10]/40 to-[#0D0B10]/10 transition-opacity" />

                {/* Card Content */}
                <div className="absolute inset-0 p-5 md:p-6 flex flex-col justify-between text-white">
                  
                  {/* Top pill & Arrow */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white border border-white/10">
                        {indexFormatted}
                      </span>
                      {item.typical_guest_range && (
                        <span className="text-[10px] font-medium tracking-wide uppercase px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-md text-white/90 border border-white/10">
                          {item.typical_guest_range}
                        </span>
                      )}
                    </div>

                    <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white transition-all duration-300 group-hover:bg-[#7C3AED] group-hover:rotate-45 shadow-sm">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Bottom Text Panel */}
                  <div className="space-y-1.5 p-3 rounded-[12px] bg-black/30 backdrop-blur-sm border border-white/10">
                    <h3 className={`font-bold font-display tracking-tight text-white ${isLarge ? 'text-2xl md:text-3xl' : isMedium ? 'text-xl md:text-2xl' : 'text-lg md:text-xl'}`}>
                      {item.name}
                    </h3>
                    
                    <p className="text-xs md:text-sm text-white/85 line-clamp-2 font-normal leading-relaxed">
                      {item.tagline || item.description}
                    </p>

                    {item.starting_budget_range && (
                      <div className="pt-1.5 text-[11px] text-[#E5B85C] font-semibold flex items-center justify-between border-t border-white/10 mt-1">
                        <span>Starting Range</span>
                        <span>{item.starting_budget_range}</span>
                      </div>
                    )}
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
