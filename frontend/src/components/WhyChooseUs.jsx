import React from 'react';
import { 
  FolderCheck, 
  ShieldCheck, 
  SlidersHorizontal, 
  Layers, 
  Eye, 
  Headset,
  Sparkles
} from 'lucide-react';

export default function WhyChooseUs() {
  const benefits = [
    {
      title: "One Planning Space",
      desc: "Keep your event requirements organized without dozens of scattered spreadsheets.",
      icon: <FolderCheck className="w-6 h-6 text-[#7C3AED] dark:text-[#8B5CF6]" />
    },
    {
      title: "Trusted Services",
      desc: "Discover vetted event professionals, certified venues, and verified caterers.",
      icon: <ShieldCheck className="w-6 h-6 text-[#22C55E]" />
    },
    {
      title: "Flexible Choices",
      desc: "Choose exactly what your event needs. Pick standalone services or a complete turnkey package.",
      icon: <SlidersHorizontal className="w-6 h-6 text-[#D9A441]" />
    },
    {
      title: "Less Coordination",
      desc: "Manage timeline, deposits, changes, and queries from one centralized platform.",
      icon: <Layers className="w-6 h-6 text-[#7C3AED] dark:text-[#8B5CF6]" />
    },
    {
      title: "Better Visibility",
      desc: "Keep real-time track of your event budget, vendor confirmations, and planning milestones.",
      icon: <Eye className="w-6 h-6 text-[#3B82F6]" />
    },
    {
      title: "Personal Support",
      desc: "Dedicated event concierges on standby to assist with custom requests and on-day peace of mind.",
      icon: <Headset className="w-6 h-6 text-[#F05A5B]" />
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-[#FAFAF8] dark:bg-[#141118] border-b border-[#E4E2DE] dark:border-[#302936] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-[#7C3AED] dark:text-[#8B5CF6] mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Why Udhbhava</span>
          </div>
          <h2 className="section-headline text-[#17151A] dark:text-[#FAF8FC] font-display">
            Everything in one place.
          </h2>
          <p className="text-base md:text-lg text-[#57545C] dark:text-[#C8C2CE] mt-3">
            Designed to replace fragmentation and stress with clarity, elegance, and verified quality.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {benefits.map((item, idx) => (
            <div
              key={idx}
              className="p-8 rounded-[16px] bg-white dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] shadow-sm hover:shadow-md transition-all hover:border-[#7C3AED]/40"
            >
              <div className="w-12 h-12 rounded-[10px] bg-[#FAFAF8] dark:bg-[#211B28] flex items-center justify-center mb-5 border border-[#E4E2DE] dark:border-[#302936]">
                {item.icon}
              </div>

              <h3 className="text-xl font-bold text-[#17151A] dark:text-[#FAF8FC] font-display mb-2">
                {item.title}
              </h3>

              <p className="text-sm text-[#57545C] dark:text-[#C8C2CE] leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
