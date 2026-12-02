import React from 'react';
import { ArrowRight, Check, Sparkles } from 'lucide-react';

export default function WeddingFeature({ onPlanWedding }) {
  const weddingInclusions = [
    "Palatial & botanical venue selections",
    "Tailored floral mandap & stage designs",
    "Curated multi-course regional & continental catering",
    "Award-winning documentary wedding photography",
    "Full-day bridal styling & guest concierge"
  ];

  return (
    <section className="py-16 md:py-24 bg-[#FFFFFF] dark:bg-[#0D0B10] border-b border-[#E4E2DE] dark:border-[#302936] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-[20px] overflow-hidden bg-[#141118] text-white border border-[#302936] shadow-2xl">
          
          {/* Background Editorial Image */}
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80"
              alt="Luxury wedding celebration"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80';
              }}
              className="w-full h-full object-cover opacity-35 transform hover:scale-105 transition-transform duration-1000"
            />
            {/* Dark gradient for text readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0D0B10] via-[#0D0B10]/85 to-transparent" />
          </div>

          <div className="relative z-10 p-8 sm:p-12 md:p-16 lg:max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D9A441]/20 border border-[#D9A441]/30 text-[#E5B85C] text-xs font-bold tracking-wider uppercase mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Signature Wedding Suite</span>
            </div>

            <h2 className="section-headline font-display text-white mb-4">
              Planning your wedding?
            </h2>

            <p className="text-base md:text-lg text-[#C8C2CE] leading-relaxed mb-8">
              From the venue and décor to catering, photography and entertainment, bring every part of your celebration together.
            </p>

            {/* Checklist */}
            <ul className="space-y-3 mb-8">
              {weddingInclusions.map((item, idx) => (
                <li key={idx} className="flex items-center gap-3 text-sm text-[#FAF8FC]">
                  <div className="w-5 h-5 rounded-full bg-[#7C3AED] flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <button
              onClick={onPlanWedding}
              className="h-12 px-8 rounded-[10px] bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-base font-semibold shadow-lg shadow-[#7C3AED]/30 transition-all flex items-center gap-2 group active:scale-95"
            >
              <span>Plan Your Wedding</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

        </div>
      </div>
    </section>
  );
}
