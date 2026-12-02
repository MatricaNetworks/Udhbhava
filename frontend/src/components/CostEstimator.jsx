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
    <section id="calculator" className="py-16 md:py-24 bg-[#FAF5EE] dark:bg-[#110C09] border-b border-[#E2D5C5] dark:border-[#3A2C23] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-[#D94204] dark:text-[#FA5A0F] mb-2">
            <Calculator className="w-3.5 h-3.5" />
            <span>Interactive Cost Estimator</span>
          </div>
          <h2 className="section-headline text-[#1C1410] dark:text-[#FBF5EC] font-display">
            Plan your requirements & budget.
          </h2>
          <p className="text-base md:text-lg text-[#57483E] dark:text-[#D4C4B4] mt-2">
            Select your event scale and services to view an immediate ballpark estimate based on verified market rates.
          </p>
        </div>

        {/* Calculator Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start rounded-[20px] bg-[#F3EBE0] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] p-6 sm:p-8 lg:p-10 shadow-sm">
          
          {/* Controls Column */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Event Type Select */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-2">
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
                        ? 'bg-[#D94204] text-white shadow-sm'
                        : 'bg-white dark:bg-[#221914] text-[#1C1410] dark:text-[#FBF5EC] border border-[#E2D5C5] dark:border-[#3A2C23]'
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
                <label className="text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4]">
                  2. Number of Guests
                </label>
                <span className="text-sm font-bold text-[#D94204] dark:text-[#FA5A0F]">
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
                className="w-full accent-[#D94204] h-2 bg-[#E2D5C5] dark:bg-[#3A2C23] rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#877568] dark:text-[#9E8B7C] mt-1">
                <span>20 (Intimate)</span>
                <span>500 (Grand)</span>
                <span>1,000+ (Extravagant)</span>
              </div>
            </div>

            {/* Service Tier */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-2">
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
                        ? 'border-[#D94204] bg-[#D94204]/5 dark:bg-[#D94204]/15'
                        : 'border-[#E2D5C5] dark:border-[#3A2C23] bg-white dark:bg-[#221914]'
                    }`}
                  >
                    <div className="text-sm font-bold text-[#1C1410] dark:text-[#FBF5EC]">{t.title}</div>
                    <div className="text-[11px] text-[#877568] dark:text-[#9E8B7C]">{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Services Checkboxes */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-2">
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
                          ? 'bg-white dark:bg-[#2C211B] border-[#D94204] text-[#D94204] dark:text-[#FBF5EC] shadow-sm'
                          : 'bg-white/60 dark:bg-[#221914] border-[#E2D5C5] dark:border-[#3A2C23] text-[#57483E] dark:text-[#D4C4B4]'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                        isChecked ? 'bg-[#D94204] border-[#D94204] text-white' : 'border-[#877568]'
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
          <div className="lg:col-span-5 bg-white dark:bg-[#221914] rounded-[16px] border border-[#E2D5C5] dark:border-[#3A2C23] p-6 shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#D94204] dark:text-[#FA5A0F]">
              Calculated Breakdown
            </span>
            <div className="text-2xl font-bold font-display text-[#1C1410] dark:text-[#FBF5EC] mt-1 mb-4">
              Estimated Total
            </div>

            <div className="p-4 rounded-[12px] bg-[#F3EBE0] dark:bg-[#2C211B] border border-[#E2D5C5] dark:border-[#3A2C23] mb-6">
              <span className="text-xs text-[#877568] dark:text-[#9E8B7C]">Estimated Total Investment</span>
              <div className="text-3xl font-extrabold text-[#D94204] dark:text-[#FA5A0F] font-display mt-0.5">
                {estimateData ? estimateData.total_formatted : 'Calculating...'}
              </div>
              <span className="text-[11px] text-[#877568] dark:text-[#9E8B7C] mt-1 block">
                Includes {selectedServices.length} selected services for {guestCount} guests
              </span>
            </div>

            {/* Breakdown line items */}
            <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1 mb-6">
              {estimateData && estimateData.breakdown.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs py-1.5 border-b border-[#EAE0D2] dark:border-[#2C211B]">
                  <span className="text-[#57483E] dark:text-[#D4C4B4] capitalize">
                    {item.service.replace('-', ' ')}
                  </span>
                  <span className="font-semibold text-[#1C1410] dark:text-[#FBF5EC]">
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
              className="w-full py-3.5 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] text-white text-sm font-semibold shadow-md transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <span>Build Plan With This Estimate</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-[11px] text-center text-[#877568] dark:text-[#9E8B7C] mt-2">
              Free quote · No tickets · 100% customized proposal
            </p>
          </div>

        </div>

      </div>
    </section>
  );
}
