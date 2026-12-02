import React, { useState } from 'react';
import ServiceCard from './ServiceCard';
import { 
  Building2, 
  Sparkles, 
  Utensils, 
  Camera, 
  Video, 
  Music, 
  PartyPopper, 
  CalendarCheck, 
  Palette,
  Layers
} from 'lucide-react';

export default function ServiceGrid({ services = [], categories = [], onExploreService }) {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const getCategoryIcon = (iconName) => {
    switch (iconName) {
      case 'Building2': return <Building2 className="w-4 h-4" />;
      case 'Sparkles': return <Sparkles className="w-4 h-4" />;
      case 'Utensils': return <Utensils className="w-4 h-4" />;
      case 'Camera': return <Camera className="w-4 h-4" />;
      case 'Video': return <Video className="w-4 h-4" />;
      case 'Music': return <Music className="w-4 h-4" />;
      case 'PartyPopper': return <PartyPopper className="w-4 h-4" />;
      case 'CalendarCheck': return <CalendarCheck className="w-4 h-4" />;
      case 'Palette': return <Palette className="w-4 h-4" />;
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

  const filteredServices = selectedCategory === 'all'
    ? services
    : services.filter(s => s.category_slug === selectedCategory);

  return (
    <section id="services" className="py-16 md:py-24 bg-[#FAF5EE] dark:bg-[#110C09] border-b border-[#E2D5C5] dark:border-[#3A2C23] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.22em] uppercase text-[#D94204] dark:text-[#FA5A0F] mb-3">
            <span className="w-6 h-[1.5px] bg-[#D94204] dark:bg-[#FA5A0F]" />
            <span>02 — Production Disciplines</span>
            <span className="w-6 h-[1.5px] bg-[#D94204] dark:bg-[#FA5A0F]" />
          </div>
          <h2 className="section-headline text-[#1C1410] dark:text-[#FBF5EC]">
            Build your event <span className="italic text-[#D94204] dark:text-[#FA5A0F]">your way.</span>
          </h2>
          <p className="text-base md:text-lg text-[#57483E] dark:text-[#D4C4B4] mt-3">
            Commission individual master artisans or bring every discipline together under one roof.
          </p>
        </div>

        {/* Category Pills Slider / Filter */}
        <div className="flex items-center justify-start md:justify-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`flex items-center gap-2 px-4 py-2 rounded-[10px] text-xs md:text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#D94204] text-white shadow-sm'
                : 'bg-[#F3EBE0] dark:bg-[#221914] text-[#57483E] dark:text-[#D4C4B4] border border-[#E2D5C5] dark:border-[#3A2C23] hover:bg-[#EAE0D2] dark:hover:bg-[#2C211B]'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>All Services</span>
          </button>

          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => setSelectedCategory(cat.slug)}
              className={`flex items-center gap-2 px-4 py-2 rounded-[10px] text-xs md:text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                selectedCategory === cat.slug
                  ? 'bg-[#D94204] text-white shadow-sm'
                  : 'bg-[#F3EBE0] dark:bg-[#221914] text-[#57483E] dark:text-[#D4C4B4] border border-[#E2D5C5] dark:border-[#3A2C23] hover:bg-[#EAE0D2] dark:hover:bg-[#2C211B]'
              }`}
            >
              {getCategoryIcon(cat.icon_name)}
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredServices.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              onExplore={onExploreService}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
