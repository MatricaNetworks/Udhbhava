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
    <section id="services" className="py-16 md:py-24 bg-[#FFFFFF] dark:bg-[#0D0B10] border-b border-[#E4E2DE] dark:border-[#302936] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-[#7C3AED] dark:text-[#8B5CF6] mb-2">
            <span>Everything Your Event Needs</span>
          </div>
          <h2 className="section-headline text-[#17151A] dark:text-[#FAF8FC] font-display">
            Build your event your way.
          </h2>
          <p className="text-base md:text-lg text-[#57545C] dark:text-[#C8C2CE] mt-3">
            Choose the services you need and bring everything together in one place.
          </p>
        </div>

        {/* Category Pills Slider / Filter */}
        <div className="flex items-center justify-start md:justify-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`flex items-center gap-2 px-4 py-2 rounded-[10px] text-xs md:text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#7C3AED] text-white shadow-sm'
                : 'bg-[#FAFAF8] dark:bg-[#1A1620] text-[#57545C] dark:text-[#C8C2CE] border border-[#E4E2DE] dark:border-[#302936] hover:bg-[#F1F1EF] dark:hover:bg-[#211B28]'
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
                  ? 'bg-[#7C3AED] text-white shadow-sm'
                  : 'bg-[#FAFAF8] dark:bg-[#1A1620] text-[#57545C] dark:text-[#C8C2CE] border border-[#E4E2DE] dark:border-[#302936] hover:bg-[#F1F1EF] dark:hover:bg-[#211B28]'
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
