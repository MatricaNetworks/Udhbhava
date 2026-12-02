import React from 'react';
import { Sparkles, Calendar, Layers, CheckCircle } from 'lucide-react';

export default function HowItWorks() {
  const steps = [
    {
      step: "01",
      title: "Choose your event",
      desc: "Wedding, birthday, corporate event, party or something else.",
      icon: <Sparkles className="w-5 h-5 text-[#7C3AED] dark:text-[#8B5CF6]" />
    },
    {
      step: "02",
      title: "Tell us what you need",
      desc: "Select services, location, date, guest count and preferences.",
      icon: <Layers className="w-5 h-5 text-[#7C3AED] dark:text-[#8B5CF6]" />
    },
    {
      step: "03",
      title: "Explore your options",
      desc: "Browse suitable venues and event services with transparent pricing.",
      icon: <Calendar className="w-5 h-5 text-[#7C3AED] dark:text-[#8B5CF6]" />
    },
    {
      step: "04",
      title: "Book your event",
      desc: "Confirm the services and start bringing your event together seamlessly.",
      icon: <CheckCircle className="w-5 h-5 text-[#7C3AED] dark:text-[#8B5CF6]" />
    }
  ];

  return (
    <section id="how-it-works" className="py-16 md:py-24 bg-[#FFFFFF] dark:bg-[#0D0B10] border-b border-[#E4E2DE] dark:border-[#302936] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-[#7C3AED] dark:text-[#8B5CF6] mb-2">
            <span>Simple 4-Step Process</span>
          </div>
          <h2 className="section-headline text-[#17151A] dark:text-[#FAF8FC] font-display">
            Planning an event doesn't have to be complicated.
          </h2>
          <p className="text-base md:text-lg text-[#57545C] dark:text-[#C8C2CE] mt-3">
            A structured, stress-free path from your initial idea to celebration day.
          </p>
        </div>

        {/* Clean Visual Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          
          {/* Connector line for desktop */}
          <div className="hidden lg:block absolute top-7 left-12 right-12 h-[2px] bg-[#E4E2DE] dark:bg-[#302936] -z-0" />

          {steps.map((item, idx) => (
            <div 
              key={idx}
              className="relative z-10 flex flex-col items-start bg-white dark:bg-[#0D0B10] p-4 lg:p-0 rounded-[16px] md:rounded-none border md:border-0 border-[#E4E2DE] dark:border-[#302936]"
            >
              {/* Step Badge */}
              <div className="w-14 h-14 rounded-[12px] bg-[#FAFAF8] dark:bg-[#1A1620] border-2 border-[#7C3AED] flex items-center justify-center font-bold text-base text-[#7C3AED] dark:text-[#8B5CF6] shadow-sm mb-6">
                {item.step}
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
