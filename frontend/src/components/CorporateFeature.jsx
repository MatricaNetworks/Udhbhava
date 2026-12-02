import React from 'react';
import { ArrowRight, Briefcase, Check, MonitorCheck } from 'lucide-react';

export default function CorporateFeature({ onPlanCorporate }) {
  const corporatePoints = [
    "High-capacity plenary auditoriums & breakout lounges",
    "4K broadcast LED video walls & synchronized hybrid audio",
    "Executive delegate registration, badging & hostesses",
    "Gourmet corporate banqueting & VIP green room hospitality"
  ];

  return (
    <section className="py-16 md:py-24 bg-[#FAFAF8] dark:bg-[#141118] border-b border-[#E4E2DE] dark:border-[#302936] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-[20px] bg-white dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] p-6 sm:p-10 lg:p-12 shadow-sm">
          
          {/* Left Text */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7C3AED]/10 text-[#7C3AED] dark:text-[#8B5CF6] text-xs font-bold tracking-wider uppercase">
              <Briefcase className="w-3.5 h-3.5" />
              <span>Enterprise & Corporate Solutions</span>
            </div>

            <h2 className="section-headline text-[#17151A] dark:text-[#FAF8FC] font-display">
              Planning a corporate event?
            </h2>

            <p className="text-base md:text-lg text-[#57545C] dark:text-[#C8C2CE] leading-relaxed">
              Conferences, product launches, team events, seminars and business gatherings.
            </p>

            <ul className="space-y-3 pt-2">
              {corporatePoints.map((point, idx) => (
                <li key={idx} className="flex items-center gap-3 text-sm text-[#17151A] dark:text-[#FAF8FC]">
                  <div className="w-5 h-5 rounded-full bg-[#7C3AED]/10 dark:bg-[#7C3AED]/20 text-[#7C3AED] dark:text-[#8B5CF6] flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" />
                  </div>
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="pt-4">
              <button
                onClick={onPlanCorporate}
                className="h-12 px-7 rounded-[10px] bg-[#17151A] hover:bg-[#302936] dark:bg-[#FAF8FC] dark:hover:bg-white text-white dark:text-[#17151A] text-sm font-semibold transition-all flex items-center gap-2 active:scale-95 shadow-sm"
              >
                <span>Plan a Corporate Event</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Image */}
          <div className="lg:col-span-5">
            <div className="rounded-[16px] overflow-hidden aspect-[4/3] relative shadow-md border border-[#E4E2DE] dark:border-[#302936]">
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
              <div className="absolute bottom-3 left-3 right-3 p-3 rounded-[10px] bg-black/60 backdrop-blur-md text-white text-xs flex items-center justify-between">
                <span>Enterprise SLA & Direct Billing</span>
                <span className="text-[#22C55E] font-bold">Turnkey AV</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
