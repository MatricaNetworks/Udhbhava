import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function FinalCTA({ onStartPlanning, onExploreServices }) {
  return (
    <section className="py-22 md:py-32 relative overflow-hidden bg-[#140D09] text-[#FBF5EC]">
      {/* Background Photography with warm obsidian & ember vignette */}
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1800&q=80"
          alt="Evening celebration pavilion lit with warm lanterns"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80';
          }}
          className="w-full h-full object-cover opacity-22"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#110C09] via-[#140D09]/78 to-[#110C09]" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(circle at 50% 42%, rgba(248, 84, 8, 0.14) 0%, rgba(17, 12, 9, 0) 60%)'
          }}
        />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

        {/* Centered Udhbhava Marquee Emblem */}
        <div className="flex justify-center mb-6">
          <img
            src="/brand/udhbhava-mark.png"
            alt="Udhbhava Event Production Emblem"
            className="h-20 sm:h-24 w-auto object-contain"
          />
        </div>

        <div className="inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.26em] uppercase text-[#E4B35A] mb-5">
          <span className="w-7 h-[1px] bg-[#E4B35A]/60" />
          <span>Udhbhava Event Production</span>
          <span className="w-7 h-[1px] bg-[#E4B35A]/60" />
        </div>

        {/* Main Heading */}
        <h2 className="hero-headline text-[#FBF5EC] mb-6">
          Ready to raise the <span className="italic text-[#FA5A0F]">pavilion?</span>
        </h2>

        {/* Supporting text */}
        <p className="text-base sm:text-lg md:text-xl text-[#D4C4B4] max-w-xl mx-auto mb-10 leading-relaxed font-normal">
          Tell us what you are celebrating and begin assembling your venues, artisans, and production timeline.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onStartPlanning}
            className="w-full sm:w-auto h-13 px-9 rounded-[8px] bg-[#D94204] hover:bg-[#FA5A0F] text-white text-sm font-semibold uppercase tracking-wider shadow-lg shadow-[#D94204]/30 transition-all flex items-center justify-center gap-2.5 group active:scale-95"
          >
            <span>Start Planning</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>

          <button
            onClick={onExploreServices}
            className="w-full sm:w-auto h-13 px-8 rounded-[8px] bg-white/8 hover:bg-white/15 backdrop-blur-md text-[#FBF5EC] border border-[#E2D5C5]/25 text-sm font-semibold tracking-wide transition-colors flex items-center justify-center gap-2"
          >
            <span>Explore Services</span>
          </button>
        </div>

      </div>
    </section>
  );
}
