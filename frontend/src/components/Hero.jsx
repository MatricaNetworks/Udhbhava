import React from 'react';
import { ArrowRight, ChevronRight, MapPin, ArrowUpRight } from 'lucide-react';
import WorkShowcaseSlider from './WorkShowcaseSlider';
import { OFFICE_CONTACT } from '../utils/contact';

const OFFICE_MAPS_URL = OFFICE_CONTACT.mapsUrl;

/* Subtle 19-ray sunburst motif inspired directly by the Udhbhava pavilion logo */
const SunburstMotif = ({ className = '' }) => {
  const rays = Array.from({ length: 19 }, (_, i) => -86 + i * (172 / 18));
  return (
    <svg
      viewBox="0 0 600 320"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g transform="translate(300, 305)">
        {rays.map((deg, idx) => (
          <line
            key={idx}
            x1="0"
            y1="-95"
            x2="0"
            y2="-285"
            stroke="currentColor"
            strokeWidth="4.5"
            strokeLinecap="round"
            transform={`rotate(${deg})`}
          />
        ))}
      </g>
    </svg>
  );
};

export default function Hero({ onStartPlanning, onExploreServices, onSelectEventType }) {
  const quickCategories = [
    { label: 'Wedding', slug: 'wedding', meta: '160+ Venues' },
    { label: 'Corporate', slug: 'corporate', meta: 'Turnkey AV' },
    { label: 'Conference', slug: 'conference', meta: 'Plenary' },
    { label: 'Birthday', slug: 'birthday', meta: 'Curated Themes' },
    { label: 'Engagement', slug: 'engagement', meta: 'Boutique' },
    { label: 'Private Soirée', slug: 'party', meta: 'Rooftop' }
  ];

  return (
    <section className="relative overflow-hidden pt-4 pb-14 sm:pt-6 sm:pb-18 md:pt-8 md:pb-22 border-b border-[#E2D5C5] dark:border-[#3A2C23] bg-[#FAF5EE] dark:bg-[#110C09] paper-texture transition-colors">

      {/* Architectural Sunburst Watermark echoing the logo's radiant canopy */}
      <SunburstMotif className="pointer-events-none select-none absolute -top-12 left-1/2 -translate-x-1/2 w-[560px] md:w-[820px] text-[#F85408]/[0.06] dark:text-[#FA5A0F]/[0.07]" />

      {/* Calm Editorial Masthead Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-5 sm:mb-7 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-2.5 border-y border-[#E2D5C5] dark:border-[#3A2C23] text-[10px] sm:text-[11px] font-semibold tracking-[0.16em] uppercase text-[#877568] dark:text-[#9E8B7C]">
          <span className="hidden md:inline text-[#D94204] dark:text-[#FA5A0F] whitespace-nowrap">
            Udhbhava Event Production
          </span>
          <span className="text-[#57483E] dark:text-[#D4C4B4]">
            <span className="hidden sm:inline">Full-Scale Event Production Services Across Karnataka</span>
            <span className="sm:hidden text-[#D94204] dark:text-[#FA5A0F]">Serving All Across Karnataka</span>
          </span>
          <a
            href={OFFICE_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#57483E] dark:text-[#D4C4B4] hover:text-[#D94204] dark:hover:text-[#FA5A0F] transition-colors whitespace-nowrap"
          >
            <MapPin className="w-3.5 h-3.5 text-[#D94204] dark:text-[#FA5A0F] shrink-0" />
            <span>Office Location</span>
            <ArrowUpRight className="w-3 h-3 shrink-0" />
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Centered Editorial Opening — Compact so the real work slider sits right in the middle of the initial viewport on Phone, Tablet & Desktop */}
        <div className="text-center max-w-3xl mx-auto mb-5 sm:mb-7">
          <h1 className="hero-headline text-[#1C1410] dark:text-[#FBF5EC]">
            What are you{' '}
            <span className="italic font-semibold text-[#D94204] dark:text-[#FA5A0F]">
              planning?
            </span>
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-[#57483E] dark:text-[#D4C4B4] max-w-2xl mx-auto mt-2.5 leading-relaxed">
            Arena summits, university convocations, heritage cultural stages, and palace weddings — crafted from structural truss to final spotlight.
          </p>
        </div>

        {/* CENTERPIECE REAL WORK SHOWCASE SLIDER — Immediately Visible Above the Fold on Mobile, Tablet & Desktop */}
        <div className="my-5 sm:my-7">
          <WorkShowcaseSlider />
        </div>

        {/* Action & Celebration Strip Beneath the Showcase */}
        <div className="max-w-5xl mx-auto mt-7 sm:mt-9 space-y-6">

          {/* Primary Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5">
            <button
              onClick={() => onStartPlanning()}
              className="h-12 sm:h-13 px-8 rounded-[8px] bg-[#D94204] hover:bg-[#B53402] text-white text-sm font-semibold tracking-wider uppercase transition-all shadow-md hover:shadow-lg hover:shadow-[#D94204]/25 flex items-center justify-center gap-2.5 group active:scale-[0.98]"
            >
              <span>Start Planning Your Event</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={onExploreServices}
              className="h-12 sm:h-13 px-7 rounded-[8px] bg-[#FFFDF9] dark:bg-[#18110D] hover:bg-[#F3EBE0] dark:hover:bg-[#221914] text-[#1C1410] dark:text-[#FBF5EC] border border-[#D4C3AE] dark:border-[#3A2C23] text-sm font-semibold tracking-wide transition-colors flex items-center justify-center gap-2"
            >
              <span>Explore Curated Services</span>
              <ChevronRight className="w-4 h-4 text-[#D94204] dark:text-[#FA5A0F]" />
            </button>
          </div>

          {/* Quick Celebration Index */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {quickCategories.map((pill) => (
              <button
                key={pill.slug}
                onClick={() => onSelectEventType(pill.slug)}
                className="group text-xs md:text-[13px] font-medium px-3.5 py-2 rounded-[8px] bg-[#FFFDF9] dark:bg-[#18110D] hover:bg-[#1C1410] hover:text-[#FAF5EE] dark:hover:bg-[#FA5A0F] dark:hover:text-[#110C09] text-[#1C1410] dark:text-[#FBF5EC] border border-[#E2D5C5] dark:border-[#3A2C23] hover:border-[#1C1410] dark:hover:border-[#FA5A0F] transition-all duration-200 flex items-center gap-2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#D94204] dark:bg-[#FA5A0F] group-hover:bg-[#FA5A0F] dark:group-hover:bg-[#110C09] transition-colors" />
                <span className="font-semibold">{pill.label}</span>
                <span className="hidden sm:inline text-[10.5px] text-[#877568] dark:text-[#9E8B7C] group-hover:text-[#D4C4B4] dark:group-hover:text-[#110C09]/80">
                  {pill.meta}
                </span>
              </button>
            ))}
          </div>

          {/* Architectural Proof Metrics */}
          <div className="pt-6 border-t border-[#E2D5C5] dark:border-[#3A2C23] grid grid-cols-3 gap-4 sm:gap-8 text-center">
            <div>
              <span className="text-2xl sm:text-3xl md:text-4xl font-semibold font-display text-[#1C1410] dark:text-[#FBF5EC] leading-none">
                500+
              </span>
              <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.12em] text-[#877568] dark:text-[#9E8B7C] block mt-1.5">
                Karnataka Estates &amp; Venues
              </span>
            </div>
            <div className="border-x border-[#E2D5C5] dark:border-[#3A2C23] px-2">
              <span className="text-2xl sm:text-3xl md:text-4xl font-semibold font-display text-[#D94204] dark:text-[#FA5A0F] leading-none">
                4.95
              </span>
              <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.12em] text-[#877568] dark:text-[#9E8B7C] block mt-1.5">
                Verified Client Rating
              </span>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl md:text-4xl font-semibold font-display text-[#1C1410] dark:text-[#FBF5EC] leading-none">
                Zero
              </span>
              <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.12em] text-[#877568] dark:text-[#9E8B7C] block mt-1.5">
                Hidden Vendor Markups
              </span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
