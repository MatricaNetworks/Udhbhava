import React from 'react';
import { ArrowRight, Check } from 'lucide-react';

export default function WeddingFeature({ onPlanWedding }) {
  const weddingInclusions = [
    'Palatial heritage estates & botanical courtyard venues',
    'Bespoke floral mandap, shamiana & stage architecture',
    'Curated multi-course regional & royal banquet dining',
    'Editorial documentary wedding cinema & fine-art stills',
    'Full-weekend bridal hospitality & family concierge'
  ];

  return (
    <section className="py-18 md:py-26 bg-[#FAF5EE] dark:bg-[#110C09] border-b border-[#E2D5C5] dark:border-[#3A2C23] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-[18px] overflow-hidden bg-[#160F0B] text-[#FBF5EC] border border-[#3A2C23] shadow-2xl">

          {/* Background Editorial Image */}
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80"
              alt="Luxury Indian wedding production by Udhbhava"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80';
              }}
              className="w-full h-full object-cover opacity-35 transform hover:scale-105 transition-transform duration-1000"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#110C09] via-[#110C09]/88 to-[#110C09]/25" />
          </div>

          {/* Subtle Inner Brass Hairline Frame */}
          <div className="pointer-events-none absolute inset-3 sm:inset-4 rounded-[12px] border border-[#E4B35A]/20" />

          <div className="relative z-10 p-8 sm:p-12 md:p-16 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            <div className="lg:max-w-2xl">
              <div className="flex items-center gap-3 text-[11px] font-bold tracking-[0.24em] uppercase text-[#E4B35A] mb-4">
                <span className="w-8 h-[1.5px] bg-[#FA5A0F]" />
                <span>Signature Wedding Atelier</span>
              </div>

              <h2 className="section-headline text-[#FBF5EC] mb-4">
                Planning a <span className="italic text-[#FA5A0F]">wedding</span> celebration?
              </h2>

              <p className="text-base md:text-lg text-[#D4C4B4] leading-relaxed mb-8">
                From the ceremonial mandap and heritage estate to heirloom dining, cinema, and live ensembles — we choreograph every ritual and evening under one cohesive design language.
              </p>

              {/* Checklist */}
              <ul className="space-y-3 mb-9">
                {weddingInclusions.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-sm text-[#FBF5EC]">
                    <div className="w-5 h-5 rounded-full bg-[#D94204] flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={onPlanWedding}
                className="h-12 px-8 rounded-[8px] bg-[#D94204] hover:bg-[#FA5A0F] text-white text-sm font-semibold uppercase tracking-wider shadow-lg shadow-[#D94204]/30 transition-all flex items-center gap-2.5 group active:scale-95"
              >
                <span>Plan Your Wedding</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>

            {/* Subtle Udhbhava Crest Stamp on Desktop */}
            <div className="hidden lg:flex flex-col items-center text-center p-6 rounded-[14px] bg-[#110C09]/70 backdrop-blur-md border border-[#3A2C23] max-w-[220px]">
              <img
                src="/brand/udhbhava-mark.png"
                alt="Udhbhava Marquee Crest"
                className="w-28 h-auto object-contain mb-3"
              />
              <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#E4B35A]">
                Royal &amp; Contemporary
              </span>
              <span className="text-xs text-[#D4C4B4] mt-1 font-display italic text-base">
                End-to-end Wedding Direction
              </span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
