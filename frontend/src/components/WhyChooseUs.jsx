import React from 'react';
import {
  FolderCheck,
  ShieldCheck,
  SlidersHorizontal,
  Layers,
  Eye,
  Headset
} from 'lucide-react';

export default function WhyChooseUs() {
  const benefits = [
    {
      index: 'I',
      title: 'One Production Studio',
      desc: 'Keep venues, guest lists, floral moodboards, and vendor briefs unified instead of scattered across spreadsheets.',
      icon: <FolderCheck className="w-5 h-5 text-[#D94204] dark:text-[#FA5A0F]" />
    },
    {
      index: 'II',
      title: 'Vetted Artisans Only',
      desc: 'Every estate, culinary house, florist, and film crew is inspected in person for craftsmanship and reliability.',
      icon: <ShieldCheck className="w-5 h-5 text-[#C78A2B] dark:text-[#E4B35A]" />
    },
    {
      index: 'III',
      title: 'Modular or Turnkey',
      desc: 'Book a single master specialist or commission full end-to-end creative direction and site production.',
      icon: <SlidersHorizontal className="w-5 h-5 text-[#D94204] dark:text-[#FA5A0F]" />
    },
    {
      index: 'IV',
      title: 'Single-Desk Coordination',
      desc: 'Manage run-of-show timelines, site visits, deposits, and menu tastings from one composed workspace.',
      icon: <Layers className="w-5 h-5 text-[#B53402] dark:text-[#E69A72]" />
    },
    {
      index: 'V',
      title: 'Bespoke Direct Quotes',
      desc: 'Every event receives a tailored line-item proposal directly from our production team — never generic templates.',
      icon: <Eye className="w-5 h-5 text-[#C78A2B] dark:text-[#E4B35A]" />
    },
    {
      index: 'VI',
      title: 'Dedicated Show Concierge',
      desc: 'Experienced production directors on call from early scouting through the final guest departure.',
      icon: <Headset className="w-5 h-5 text-[#D94204] dark:text-[#FA5A0F]" />
    }
  ];

  return (
    <section className="py-18 md:py-26 bg-[#F3EBE0] dark:bg-[#18110D] border-b border-[#E2D5C5] dark:border-[#3A2C23] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.22em] uppercase text-[#D94204] dark:text-[#FA5A0F] mb-3">
            <span className="w-6 h-[1.5px] bg-[#D94204] dark:bg-[#FA5A0F]" />
            <span>Why Udhbhava</span>
            <span className="w-6 h-[1.5px] bg-[#D94204] dark:bg-[#FA5A0F]" />
          </div>
          <h2 className="section-headline text-[#1C1410] dark:text-[#FBF5EC]">
            Everything under <span className="italic text-[#D94204] dark:text-[#FA5A0F]">one canopy.</span>
          </h2>
          <p className="text-base md:text-lg text-[#57483E] dark:text-[#D4C4B4] mt-3">
            Built to replace vendor chaos with quiet precision, heirloom warmth, and verified craft.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {benefits.map((item, idx) => (
            <div
              key={idx}
              className="p-8 rounded-[14px] bg-[#FFFDF9] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] shadow-xs hover:shadow-md transition-all hover:border-[#D94204]/45 dark:hover:border-[#FA5A0F]/45"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="w-11 h-11 rounded-[8px] bg-[#FAF5EE] dark:bg-[#18110D] flex items-center justify-center border border-[#E2D5C5] dark:border-[#3A2C23]">
                  {item.icon}
                </div>
                <span className="font-display italic text-lg text-[#C78A2B] dark:text-[#E4B35A]">
                  {item.index}
                </span>
              </div>

              <h3 className="text-2xl font-semibold text-[#1C1410] dark:text-[#FBF5EC] font-display mb-2">
                {item.title}
              </h3>

              <p className="text-sm text-[#57483E] dark:text-[#D4C4B4] leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
