import React, { useState, useEffect } from 'react';
import { Calculator, Sparkles, Check, ArrowRight, IndianRupee } from 'lucide-react';

export default function CostEstimator({ onProceedWithEstimate }) {
  const [eventType, setEventType] = useState('wedding');
  const [guestCount, setGuestCount] = useState(250);
  const [tier, setTier] = useState('premium');
  const [selectedServices, setSelectedServices] = useState([
    'venue', 'decoration', 'catering', 'photography'
  ]);
  const [estimateData, setEstimateData] = useState(null);
  const [loading, setLoading] = useState(false);

  const availableServices = [
    { slug: 'venue', label: 'Venue' },
    { slug: 'decoration', label: 'Floral & Decor' },
    { slug: 'catering', label: 'Food & Beverage' },
    { slug: 'photography', label: 'Photography' },
    { slug: 'videography', label: 'Cinematography' },
    { slug: 'music-dj', label: 'Music & DJ' },
    { slug: 'entertainment', label: 'Live Entertainment' },
    { slug: 'event-planning', label: 'Full Coordination' },
    { slug: 'makeup-styling', label: 'Styling & Makeup' },
  ];

  const toggleService = (slug) => {
    if (selectedServices.includes(slug)) {
      if (selectedServices.length > 1) {
        setSelectedServices(selectedServices.filter(s => s !== slug));
      }
    } else {
      setSelectedServices([...selectedServices, slug]);
    }
  };

  useEffect(() => {
    // Fetch calculation from backend
    const fetchEstimate = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/estimate-cost', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event_type: eventType,
            guest_count: guestCount,
            selected_services: selectedServices,
            tier: tier
          })
        });
        if (res.ok) {
          const data = await res.json();
          setEstimateData(data);
        }
      } catch (err) {
        console.error("Estimate fetch error", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEstimate();
  }, [eventType, guestCount, selectedServices, tier]);

  return (
    <section id="calculator" className="py-16 md:py-24 bg-[#FFFFFF] dark:bg-[#0D0B10] border-b border-[#E4E2DE] dark:border-[#302936] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-[#7C3AED] dark:text-[#8B5CF6] mb-2">
            <Calculator className="w-3.5 h-3.5" />
            <span>Interactive Cost Estimator</span>
          </div>
          <h2 className="section-headline text-[#17151A] dark:text-[#FAF8FC] font-display">
            Plan your requirements & budget.
          </h2>
          <p className="text-base md:text-lg text-[#57545C] dark:text-[#C8C2CE] mt-2">
            Select your event scale and services to view an immediate ballpark estimate based on verified market rates.
          </p>
        </div>

        {/* Calculator Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start rounded-[20px] bg-[#FAFAF8] dark:bg-[#141118] border border-[#E4E2DE] dark:border-[#302936] p-6 sm:p-8 lg:p-10 shadow-sm">
          
          {/* Controls Column */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Event Type Select */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-2">
                1. Select Celebration
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {[
                  { slug: 'wedding', label: 'Wedding' },
                  { slug: 'birthday', label: 'Birthday' },
                  { slug: 'corporate', label: 'Corporate' },
                  { slug: 'engagement', label: 'Engagement' },
                  { slug: 'party', label: 'Party' },
                ].map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setEventType(item.slug)}
                    className={`py-2 px-3 rounded-[8px] text-xs font-semibold text-center transition-all ${
                      eventType === item.slug
                        ? 'bg-[#7C3AED] text-white shadow-sm'
                        : 'bg-white dark:bg-[#1A1620] text-[#17151A] dark:text-[#FAF8FC] border border-[#E4E2DE] dark:border-[#302936]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Guest Count Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE]">
                  2. Number of Guests
                </label>
                <span className="text-sm font-bold text-[#7C3AED] dark:text-[#8B5CF6]">
                  {guestCount} Guests
                </span>
              </div>
              <input
                type="range"
                min="20"
                max="1000"
                step="10"
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                className="w-full accent-[#7C3AED] h-2 bg-[#E4E2DE] dark:bg-[#302936] rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#85818A] dark:text-[#96909C] mt-1">
                <span>20 (Intimate)</span>
                <span>500 (Grand)</span>
                <span>1,000+ (Extravagant)</span>
              </div>
            </div>

            {/* Service Tier */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-2">
                3. Quality Tier
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'essential', title: 'Essential', desc: 'Core essentials' },
                  { id: 'premium', title: 'Premium', desc: 'Signature aesthetic' },
                  { id: 'luxury', title: 'Luxury', desc: 'Bespoke high-end' }
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTier(t.id)}
                    className={`p-3 rounded-[10px] text-left transition-all border ${
                      tier === t.id
                        ? 'border-[#7C3AED] bg-[#7C3AED]/5 dark:bg-[#7C3AED]/15'
                        : 'border-[#E4E2DE] dark:border-[#302936] bg-white dark:bg-[#1A1620]'
                    }`}
                  >
                    <div className="text-sm font-bold text-[#17151A] dark:text-[#FAF8FC]">{t.title}</div>
                    <div className="text-[11px] text-[#85818A] dark:text-[#96909C]">{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Services Checkboxes */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-2">
                4. Select Services Needed
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {availableServices.map((svc) => {
                  const isChecked = selectedServices.includes(svc.slug);
                  return (
                    <button
                      key={svc.slug}
                      type="button"
                      onClick={() => toggleService(svc.slug)}
                      className={`flex items-center gap-2 p-2.5 rounded-[8px] text-xs font-medium text-left transition-all border ${
                        isChecked
                          ? 'bg-white dark:bg-[#211B28] border-[#7C3AED] text-[#7C3AED] dark:text-[#FAF8FC] shadow-sm'
                          : 'bg-white/60 dark:bg-[#1A1620] border-[#E4E2DE] dark:border-[#302936] text-[#57545C] dark:text-[#C8C2CE]'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                        isChecked ? 'bg-[#7C3AED] border-[#7C3AED] text-white' : 'border-[#85818A]'
                      }`}>
                        {isChecked && <Check className="w-3 h-3" />}
                      </div>
                      <span className="truncate">{svc.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Result / Estimation Summary Column */}
          <div className="lg:col-span-5 bg-white dark:bg-[#1A1620] rounded-[16px] border border-[#E4E2DE] dark:border-[#302936] p-6 shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C3AED] dark:text-[#8B5CF6]">
              Calculated Breakdown
            </span>
            <div className="text-2xl font-bold font-display text-[#17151A] dark:text-[#FAF8FC] mt-1 mb-4">
              Estimated Total
            </div>

            <div className="p-4 rounded-[12px] bg-[#FAFAF8] dark:bg-[#211B28] border border-[#E4E2DE] dark:border-[#302936] mb-6">
              <span className="text-xs text-[#85818A] dark:text-[#96909C]">Estimated Total Investment</span>
              <div className="text-3xl font-extrabold text-[#7C3AED] dark:text-[#8B5CF6] font-display mt-0.5">
                {estimateData ? estimateData.total_formatted : 'Calculating...'}
              </div>
              <span className="text-[11px] text-[#85818A] dark:text-[#96909C] mt-1 block">
                Includes {selectedServices.length} selected services for {guestCount} guests
              </span>
            </div>

            {/* Breakdown line items */}
            <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1 mb-6">
              {estimateData && estimateData.breakdown.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs py-1.5 border-b border-[#F1F1EF] dark:border-[#211B28]">
                  <span className="text-[#57545C] dark:text-[#C8C2CE] capitalize">
                    {item.service.replace('-', ' ')}
                  </span>
                  <span className="font-semibold text-[#17151A] dark:text-[#FAF8FC]">
                    {item.cost_formatted}
                  </span>
                </div>
              ))}
            </div>

            {/* Action CTA */}
            <button
              onClick={() => onProceedWithEstimate({
                eventType,
                guestCount,
                selectedServices,
                estimatedTotal: estimateData ? estimateData.total_estimated_cost : 0,
                tier
              })}
              className="w-full py-3.5 rounded-[10px] bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-semibold shadow-md transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <span>Build Plan With This Estimate</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-[11px] text-center text-[#85818A] dark:text-[#96909C] mt-2">
              Free quote · No tickets · 100% customized proposal
            </p>
          </div>

        </div>

      </div>
    </section>
  );
}
