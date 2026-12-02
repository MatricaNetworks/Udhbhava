import React from 'react';
import { ArrowRight, Check } from 'lucide-react';

export default function CorporateFeature({ onPlanCorporate }) {
  const corporatePoints = [
    'High-capacity plenary auditoriums & executive breakout salons',
    '4K broadcast LED video walls & synchronized hybrid audio',
    'Executive delegate registration, badging & concierge desk',
    'Gourmet corporate banqueting & VIP green room hospitality'
  ];

  return (
    <section className="py-18 md:py-26 bg-[#F3EBE0] dark:bg-[#18110D] border-b border-[#E2D5C5] dark:border-[#3A2C23] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center rounded-[18px] bg-[#FFFDF9] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] p-6 sm:p-10 lg:p-12 shadow-sm">

          {/* Left Text */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-3 text-[11px] font-bold tracking-[0.22em] uppercase text-[#D94204] dark:text-[#FA5A0F]">
              <span className="w-8 h-[1.5px] bg-[#D94204] dark:bg-[#FA5A0F]" />
              <span>Enterprise &amp; Summit Production</span>
            </div>

            <h2 className="section-headline text-[#1C1410] dark:text-[#FBF5EC]">
              Staging a <span className="italic text-[#D94204] dark:text-[#FA5A0F]">corporate</span> gathering?
            </h2>

            <p className="text-base md:text-lg text-[#57483E] dark:text-[#D4C4B4] leading-relaxed">
              Conferences, flagship launches, leadership summits, town halls, and executive offsites produced with broadcast precision.
            </p>

            <ul className="space-y-3 pt-1">
              {corporatePoints.map((point, idx) => (
                <li key={idx} className="flex items-center gap-3 text-sm text-[#1C1410] dark:text-[#FBF5EC]">
                  <div className="w-5 h-5 rounded-full bg-[#D94204]/12 dark:bg-[#FA5A0F]/20 text-[#D94204] dark:text-[#FA5A0F] flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" />
                  </div>
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="pt-3">
              <button
                onClick={onPlanCorporate}
                className="h-12 px-7 rounded-[8px] bg-[#1C1410] hover:bg-[#D94204] dark:bg-[#FBF5EC] dark:hover:bg-[#FA5A0F] text-[#FAF5EE] dark:text-[#110C09] dark:hover:text-white text-xs font-semibold uppercase tracking-wider transition-all flex items-center gap-2.5 active:scale-95 shadow-sm"
              >
                <span>Plan a Corporate Event</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Image */}
          <div className="lg:col-span-5">
            <div className="rounded-[14px] overflow-hidden aspect-[4/3] relative shadow-md border border-[#E2D5C5] dark:border-[#3A2C23]">
              <img
                src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80"
                alt="Corporate conference stage and audience"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80';
                }}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute bottom-3 left-3 right-3 p-3 rounded-[8px] bg-[#110C09]/80 backdrop-blur-md text-[#FBF5EC] text-xs flex items-center justify-between border border-white/10">
                <span>Enterprise SLA &amp; Direct Billing</span>
                <span className="text-[#E4B35A] font-bold uppercase tracking-wider text-[10px]">Turnkey AV</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
