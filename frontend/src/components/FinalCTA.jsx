import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function FinalCTA({ onStartPlanning, onExploreServices }) {
  return (
    <section className="py-20 md:py-32 relative overflow-hidden bg-[#0D0B10] text-white">
      {/* Background Photography with atmospheric overlay */}
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1800&q=80"
          alt="Magical evening celebration with warm lights and dining"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80';
          }}
          className="w-full h-full object-cover opacity-25 transform hover:scale-105 transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0B10] via-[#0D0B10]/70 to-[#0D0B10]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[#E5B85C] text-xs font-bold tracking-wider uppercase mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>YOUR CELEBRATION AWAITS</span>
        </div>

        {/* Main Heading */}
        <h2 className="hero-headline font-display text-white mb-6">
          Let's plan something unforgettable.
        </h2>

        {/* Supporting text */}
        <p className="text-lg md:text-xl text-[#C8C2CE] max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
          Tell us what you're celebrating and start building your event.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onStartPlanning}
            className="w-full sm:w-auto h-13 px-9 rounded-[10px] bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-base font-semibold shadow-lg shadow-[#7C3AED]/30 transition-all flex items-center justify-center gap-2 group active:scale-95"
          >
            <span>Start Planning</span>
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </button>

          <button
            onClick={onExploreServices}
            className="w-full sm:w-auto h-13 px-8 rounded-[10px] bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/20 text-base font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <span>Explore Services</span>
          </button>
        </div>

      </div>
    </section>
  );
}
