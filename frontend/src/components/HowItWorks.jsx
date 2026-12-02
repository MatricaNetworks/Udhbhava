import React from 'react';

export default function HowItWorks() {
  const steps = [
    {
      step: '01',
      title: 'Define the occasion',
      desc: 'Wedding, milestone birthday, executive summit, private soirée, or a multi-day celebration.'
    },
    {
      step: '02',
      title: 'Share your brief',
      desc: 'Select production disciplines, city, preferred dates, guest count, and aesthetic direction.'
    },
    {
      step: '03',
      title: 'Review tailored proposals',
      desc: 'Receive curated estate options, stage concepts, and a custom quotation built around your brief.'
    },
    {
      step: '04',
      title: 'Direct & celebrate',
      desc: 'Lock in your production schedule while our concierge coordinates every partner to showtime.'
    }
  ];

  return (
    <section id="how-it-works" className="py-18 md:py-26 bg-[#FAF5EE] dark:bg-[#110C09] border-b border-[#E2D5C5] dark:border-[#3A2C23] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.22em] uppercase text-[#D94204] dark:text-[#FA5A0F] mb-3">
            <span className="w-6 h-[1.5px] bg-[#D94204] dark:bg-[#FA5A0F]" />
            <span>The Production Process</span>
            <span className="w-6 h-[1.5px] bg-[#D94204] dark:bg-[#FA5A0F]" />
          </div>
          <h2 className="section-headline text-[#1C1410] dark:text-[#FBF5EC]">
            From first sketch to <span className="italic text-[#D94204] dark:text-[#FA5A0F]">opening curtain.</span>
          </h2>
          <p className="text-base md:text-lg text-[#57483E] dark:text-[#D4C4B4] mt-3">
            A clear, unhurried four-stage path designed so you enjoy every moment of hosting.
          </p>
        </div>

        {/* Architectural Blueprint Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">

          {/* Hairline connector on desktop */}
          <div className="hidden lg:block absolute top-8 left-12 right-12 h-[1px] bg-[#D8C7B2] dark:bg-[#3A2C23] z-0" />

          {steps.map((item, idx) => (
            <div
              key={idx}
              className="relative z-10 flex flex-col items-start bg-[#FFFDF9] dark:bg-[#18110D] p-6 rounded-[14px] border border-[#E2D5C5] dark:border-[#3A2C23] shadow-xs"
            >
              <div className="w-14 h-14 rounded-[10px] bg-[#FAF5EE] dark:bg-[#221914] border border-[#D94204]/40 dark:border-[#FA5A0F]/45 flex items-center justify-center font-display font-semibold text-2xl text-[#D94204] dark:text-[#FA5A0F] mb-6">
                {item.step}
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
