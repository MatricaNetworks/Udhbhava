import React from 'react';
import { 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  Award, 
  Clock, 
  Users, 
  Calendar,
  CheckCircle2,
  ChevronRight,
  MapPin,
  Star
} from 'lucide-react';

const FALLBACK_HERO = 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80';

export default function Hero({ onStartPlanning, onExploreServices, onSelectEventType }) {
  const quickPills = [
    { label: "Wedding", slug: "wedding", count: "160+ Venues" },
    { label: "Birthday", slug: "birthday", count: "Curated Themes" },
    { label: "Corporate", slug: "corporate", count: "Turnkey AV" },
    { label: "Engagement", slug: "engagement", count: "Boutique" },
    { label: "Conference", slug: "conference", count: "Plenary" },
    { label: "Private Soirée", slug: "party", count: "Rooftop" }
  ];

  return (
    <section className="relative overflow-hidden pt-8 pb-16 md:pt-16 md:pb-24 border-b border-[#E4E2DE] dark:border-[#302936] bg-[#FFFFFF] dark:bg-[#0D0B10]">
      {/* Editorial Luxury Ambient Glows */}
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-gradient-to-br from-[#7C3AED]/10 via-[#D9A441]/5 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#F05A5B]/5 dark:bg-[#7C3AED]/5 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Top Luxury Marquee Ribbon */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="inline-flex flex-wrap items-center gap-3 px-3.5 py-1.5 rounded-full bg-[#FAFAF8] dark:bg-[#141118] border border-[#E4E2DE] dark:border-[#302936] text-[11px] font-semibold text-[#57545C] dark:text-[#C8C2CE]">
          <span className="flex items-center gap-1.5 text-[#7C3AED] dark:text-[#8B5CF6] font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Bespoke Event Platform
          </span>
          <span className="text-[#85818A] dark:text-[#96909C]">·</span>
          <span>Exclusively Across India</span>
          <span className="text-[#85818A] dark:text-[#96909C]">·</span>
          <span className="text-[#22C55E] flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse" />
            Live Concierge Active
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7C3AED]/10 text-[#7C3AED] dark:text-[#8B5CF6] border border-[#7C3AED]/20 text-xs font-bold tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-[#7C3AED] animate-ping" />
              <span>PLAN SOMETHING UNFORGETTABLE</span>
            </div>

            {/* Main Headline */}
            <h1 className="hero-headline text-[#17151A] dark:text-[#FAF8FC] font-display">
              What are you <span className="text-[#7C3AED] dark:text-[#8B5CF6] underline decoration-[#D9A441]/50 decoration-wavy decoration-2">planning?</span>
            </h1>

            {/* Supporting Copy */}
            <p className="text-lg md:text-xl text-[#57545C] dark:text-[#C8C2CE] max-w-2xl leading-relaxed font-normal">
              From grand royal weddings and milestone celebrations to executive summits across India, discover and book verified venues, master caterers, and artists in one place.
            </p>

            {/* Instant Event Category Pills */}
            <div className="pt-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#85818A] dark:text-[#96909C] block mb-2.5">
                Select your celebration type to begin:
              </span>
              <div className="flex flex-wrap gap-2">
                {quickPills.map((pill) => (
                  <button
                    key={pill.slug}
                    onClick={() => onSelectEventType(pill.slug)}
                    className="group text-xs md:text-sm font-semibold px-3.5 py-2 rounded-[10px] bg-[#F7F5F2] dark:bg-[#1A1620] hover:bg-[#7C3AED] hover:text-white dark:hover:bg-[#7C3AED] text-[#17151A] dark:text-[#FAF8FC] border border-[#E4E2DE] dark:border-[#302936] transition-all duration-200 hover:border-[#7C3AED] hover:shadow-sm flex items-center gap-1.5"
                  >
                    <span>{pill.label}</span>
                    <span className="text-[10px] opacity-70 group-hover:text-white">({pill.count})</span>
                  </button>
                ))}
              </div>
            </div>

            {/* CTA Group */}
            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <button
                onClick={() => onStartPlanning()}
                className="h-13 px-8 rounded-[10px] bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-base font-semibold transition-all shadow-md hover:shadow-xl hover:shadow-[#7C3AED]/25 flex items-center justify-center gap-2 group active:scale-98"
              >
                <span>Start Planning</span>
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                onClick={onExploreServices}
                className="h-13 px-7 rounded-[10px] bg-transparent hover:bg-[#F7F5F2] dark:hover:bg-[#1A1620] text-[#17151A] dark:text-[#FAF8FC] border border-[#E4E2DE] dark:border-[#302936] text-base font-semibold transition-colors flex items-center justify-center gap-2"
              >
                <span>Explore Verified Services</span>
                <ChevronRight className="w-4 h-4 text-[#85818A]" />
              </button>
            </div>

            {/* Proof Metrics */}
            <div className="pt-6 border-t border-[#E4E2DE] dark:border-[#302936] grid grid-cols-3 gap-6">
              <div className="flex flex-col">
                <span className="text-2xl md:text-3xl font-extrabold font-display text-[#17151A] dark:text-[#FAF8FC]">
                  500+
                </span>
                <span className="text-xs text-[#85818A] dark:text-[#96909C] mt-0.5">
                  Curated Indian Venues
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl md:text-3xl font-extrabold font-display text-[#17151A] dark:text-[#FAF8FC]">
                  4.95★
                </span>
                <span className="text-xs text-[#85818A] dark:text-[#96909C] mt-0.5">
                  Verified Client Rating
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl md:text-3xl font-extrabold font-display text-[#17151A] dark:text-[#FAF8FC]">
                  Zero
                </span>
                <span className="text-xs text-[#85818A] dark:text-[#96909C] mt-0.5">
                  Hidden Vendor Markups
                </span>
              </div>
            </div>

          </div>

          {/* Right Editorial Photography Layout */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Primary Feature Image Frame */}
              <div className="relative rounded-[22px] overflow-hidden shadow-2xl border border-[#E4E2DE] dark:border-[#302936] aspect-[4/5] bg-[#F1F1EF] dark:bg-[#1A1620] group">
                <img
                  src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80"
                  alt="Celebration banquet and elegant floral decor at a modern event"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_HERO;
                  }}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="eager"
                />
                
                {/* Refined gradient vignette for contrast */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />

                {/* Overlaid Event Snapshot Card */}
                <div className="absolute bottom-4 left-4 right-4 p-4 rounded-[16px] bg-white/95 dark:bg-[#141118]/95 backdrop-blur-md border border-white/20 dark:border-[#302936] shadow-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold tracking-wider uppercase text-[#7C3AED] dark:text-[#8B5CF6]">
                        Signature Experience
                      </span>
                      <h4 className="text-sm font-bold text-[#17151A] dark:text-[#FAF8FC]">
                        Bespoke Banqueting & Floral Styling
                      </h4>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#7C3AED]/10 text-[#7C3AED] dark:text-[#8B5CF6]">
                      Full Turnkey
                    </span>
                  </div>
                  <p className="text-xs text-[#57545C] dark:text-[#C8C2CE] mt-1">
                    Heritage Venue · Multi-Course Catering · Master Cinematography
                  </p>
                </div>
              </div>

              {/* Floating Mini Badge Card Left */}
              <div className="hidden sm:flex absolute -top-5 -left-6 p-4 rounded-[16px] bg-white dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] shadow-2xl items-center gap-3">
                <div className="w-10 h-10 rounded-[10px] bg-[#D9A441]/10 flex items-center justify-center text-[#D9A441]">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#17151A] dark:text-[#FAF8FC]">
                    Dedicated Concierge
                  </div>
                  <div className="text-[11px] text-[#85818A] dark:text-[#96909C]">
                    Single Point of Contact
                  </div>
                </div>
              </div>

              {/* Floating Mini Badge Right */}
              <div className="hidden sm:flex absolute -bottom-5 -right-6 p-4 rounded-[16px] bg-white dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] shadow-2xl items-center gap-3">
                <div className="w-10 h-10 rounded-[10px] bg-[#22C55E]/10 flex items-center justify-center text-[#22C55E]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#17151A] dark:text-[#FAF8FC]">
                    Transparent Pricing
                  </div>
                  <div className="text-[11px] text-[#85818A] dark:text-[#96909C]">
                    Verified Quotes · No Tickets
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
