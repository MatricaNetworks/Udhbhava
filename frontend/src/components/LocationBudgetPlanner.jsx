import React, { useState } from 'react';
import {
  MapPin,
  ArrowRight,
  Check,
  Navigation,
  Compass,
  CheckCircle2,
  Search,
  ArrowUpRight
} from 'lucide-react';
import { buildQuoteWhatsAppUrl } from '../utils/contact';

const FALLBACK_IMAGE = '/destinations/bengaluru.jpg';

export default function LocationBudgetPlanner({
  onApplyLocationAndBudget,
  currentLocation = 'Bengaluru',
  currentBudget = 'Signature Production (Custom Quote)'
}) {
  const [locationMode, setLocationMode] = useState('browse'); // 'browse' | 'custom'
  const [selectedCity, setSelectedCity] = useState(currentLocation);
  const [customLocation, setCustomLocation] = useState('');
  const [selectedBudget, setSelectedBudget] = useState(currentBudget);
  const [guestScale, setGuestScale] = useState(200);
  const [activeRegion, setActiveRegion] = useState('all');
  const [searchFilter, setSearchFilter] = useState('');

  // Curated Karnataka-wide event destinations with authentic famous Karnataka landmark photography
  const karnatakaDestinations = [
    // Bengaluru & Old Mysuru
    {
      city: 'Bengaluru',
      district: 'Old Mysuru',
      region: 'old-mysuru',
      tag: 'Vidhana Soudha, Palace Grounds & Convention Arenas',
      venuesCount: '160+ Venues',
      image: '/destinations/bengaluru.jpg'
    },
    {
      city: 'Mysuru',
      district: 'Old Mysuru',
      region: 'old-mysuru',
      tag: 'Royal Heritage Palaces, Courtyards & Grand Mandapas',
      venuesCount: '65+ Venues',
      image: '/destinations/mysuru.jpg'
    },
    {
      city: 'Kabini & Nagarhole',
      district: 'Old Mysuru',
      region: 'old-mysuru',
      tag: 'Luxury Backwater Lodges & Riverside Celebrations',
      venuesCount: '20+ Venues',
      image: '/destinations/kabini.jpg'
    },
    {
      city: 'Hassan & Belur',
      district: 'Old Mysuru',
      region: 'old-mysuru',
      tag: 'Hoysala Heritage Estates & Traditional Convention Halls',
      venuesCount: '25+ Venues',
      image: '/destinations/hassan.jpg'
    },
    {
      city: 'Tumakuru',
      district: 'Old Mysuru',
      region: 'old-mysuru',
      tag: 'Devarayanadurga Foothills & Large Open-Air Grounds',
      venuesCount: '25+ Venues',
      image: '/destinations/tumakuru.jpg'
    },

    // Malnad & Western Ghats
    {
      city: 'Coorg (Kodagu)',
      district: 'Malnad',
      region: 'malnad',
      tag: 'Misty Coffee Estate Resorts & Luxury Hilltop Villas',
      venuesCount: '40+ Venues',
      image: '/destinations/coorg.jpg'
    },
    {
      city: 'Chikkamagaluru',
      district: 'Malnad',
      region: 'malnad',
      tag: 'Western Ghats Coffee Plantations & Boutique Retreats',
      venuesCount: '35+ Venues',
      image: '/destinations/chikkamagaluru.jpg'
    },
    {
      city: 'Shivamogga',
      district: 'Malnad',
      region: 'malnad',
      tag: 'Jog Falls Malnad Retreats, Cultural Stages & Estates',
      venuesCount: '30+ Venues',
      image: '/destinations/shivamogga.jpg'
    },
    {
      city: 'Sakleshpur',
      district: 'Malnad',
      region: 'malnad',
      tag: 'Manjarabad Hilltop Estates & Intimate Celebrations',
      venuesCount: '25+ Venues',
      image: '/destinations/sakleshpur.jpg'
    },

    // Coastal Karnataka
    {
      city: 'Mangaluru',
      district: 'Coastal Karnataka',
      region: 'coastal',
      tag: 'Panambur Coastal Resorts, Convention Halls & Lawns',
      venuesCount: '55+ Venues',
      image: '/destinations/mangaluru.jpg'
    },
    {
      city: 'Udupi & Manipal',
      district: 'Coastal Karnataka',
      region: 'coastal',
      tag: 'Malpe Coastline, University Halls & Heritage Venues',
      venuesCount: '40+ Venues',
      image: '/destinations/udupi.jpg'
    },
    {
      city: 'Gokarna & Karwar',
      district: 'Coastal Karnataka',
      region: 'coastal',
      tag: 'Om Beach Cliffside Resorts & Sunset Coastal Soirées',
      venuesCount: '20+ Venues',
      image: '/destinations/gokarna.jpg'
    },

    // North Karnataka
    {
      city: 'Hubballi–Dharwad',
      district: 'North Karnataka',
      region: 'north',
      tag: 'Unkal Lakefront Venues, Convention Centres & Lawns',
      venuesCount: '45+ Venues',
      image: '/destinations/hubballi.jpg'
    },
    {
      city: 'Belagavi',
      district: 'North Karnataka',
      region: 'north',
      tag: 'Resort Estates, Executive Summits & Grand Grounds',
      venuesCount: '35+ Venues',
      image: '/destinations/belagavi.jpg'
    },
    {
      city: 'Ballari & Vijayapura',
      district: 'North Karnataka',
      region: 'north',
      tag: 'Gol Gumbaz Heritage Settings & Grand Celebration Lawns',
      venuesCount: '25+ Venues',
      image: '/destinations/vijayapura.jpg'
    },
    {
      city: 'Kalaburagi',
      district: 'North Karnataka',
      region: 'north',
      tag: 'Regional Summit Auditoriums & Grand Banquet Venues',
      venuesCount: '20+ Venues',
      image: '/destinations/kalaburagi.jpg'
    },

    // Central & Heritage Karnataka
    {
      city: 'Hampi & Hospet',
      district: 'Central & Heritage',
      region: 'central',
      tag: 'UNESCO Heritage Stone Retreats & Luxury Pavilions',
      venuesCount: '25+ Venues',
      image: '/destinations/hampi.jpg'
    },
    {
      city: 'Davanagere',
      district: 'Central & Heritage',
      region: 'central',
      tag: 'Central Karnataka Convention Halls & Grand Banquets',
      venuesCount: '25+ Venues',
      image: '/destinations/davanagere.jpg'
    }
  ];

  // Popular Karnataka event hubs & neighborhoods for quick custom selection
  const popularAreasInKarnataka = [
    'Sadashivnagar, Bengaluru',
    'Whitefield, Bengaluru',
    'Indiranagar, Bengaluru',
    'Yelahanka & Devanahalli, Bengaluru',
    'Kanakapura Road, Bengaluru',
    'Jayanagar & JP Nagar, Bengaluru',
    'Mysuru Palace Road',
    'Madikeri, Coorg',
    'Chikkamagaluru Coffee Estates',
    'Mangaluru City & Surathkal',
    'Udupi & Manipal',
    'Hubballi–Dharwad',
    'Belagavi',
    'Hampi & Hospet',
    'Shivamogga',
    'Sakleshpur',
    'Kabini Backwaters',
    'Tumakuru',
    'Hassan',
    'Davanagere'
  ];

  const productionTiers = [
    {
      label: 'Intimate Gathering',
      range: 'Intimate Gathering (Custom Quote)',
      desc: 'Private dinners, family milestones & compact setups',
      badge: 'Essential'
    },
    {
      label: 'Boutique Celebration',
      range: 'Boutique Celebration (Custom Quote)',
      desc: 'Engagements, cocktail soirées & curated themed events',
      badge: 'Popular'
    },
    {
      label: 'Signature Production',
      range: 'Signature Production (Custom Quote)',
      desc: 'Weddings, university convocations & corporate galas',
      badge: 'Signature'
    },
    {
      label: 'Grand Turnkey Scale',
      range: 'Grand Turnkey Scale (Custom Quote)',
      desc: 'Multi-day celebrations, arenas & custom pavilion builds',
      badge: 'Flagship'
    }
  ];

  // Filtering Karnataka destinations
  const filteredDestinations = karnatakaDestinations.filter((d) => {
    const matchesRegion = activeRegion === 'all' || d.region === activeRegion;
    const q = searchFilter.toLowerCase();
    const matchesSearch =
      q === '' ||
      d.city.toLowerCase().includes(q) ||
      d.district.toLowerCase().includes(q) ||
      d.tag.toLowerCase().includes(q);
    return matchesRegion && matchesSearch;
  });

  const effectiveLocation =
    locationMode === 'custom' && customLocation.trim()
      ? customLocation.trim()
      : selectedCity;

  const handleApply = () => {
    onApplyLocationAndBudget({
      location: effectiveLocation,
      budget: selectedBudget,
      guestCount: guestScale
    });
  };

  return (
    <section id="location-budget" className="py-16 md:py-24 bg-[#FAF5EE] dark:bg-[#110C09] border-b border-[#E2D5C5] dark:border-[#3A2C23] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.22em] uppercase text-[#D94204] dark:text-[#FA5A0F] mb-3">
            <span className="w-6 h-[1.5px] bg-[#D94204] dark:bg-[#FA5A0F]" />
            <span>Karnataka Destinations &amp; Production Scope</span>
            <span className="w-6 h-[1.5px] bg-[#D94204] dark:bg-[#FA5A0F]" />
          </div>

          <h2 className="section-headline text-[#1C1410] dark:text-[#FBF5EC]">
            Where in Karnataka is your <span className="italic text-[#D94204] dark:text-[#FA5A0F]">celebration?</span>
          </h2>

          <p className="text-base md:text-lg text-[#57483E] dark:text-[#D4C4B4] mt-2">
            Select any destination across Karnataka or enter your exact city, town, or venue — custom quotations are prepared on consultation.
          </p>
        </div>

        {/* Two-Column Grid: Karnataka Location Exploration on Left, Scope & Summary on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Column: Across-Karnataka Location Selector */}
          <div className="lg:col-span-7 space-y-5">

            {/* Mode Switcher */}
            <div className="flex flex-col min-[440px]:flex-row items-stretch min-[440px]:items-center gap-1.5 p-1.5 rounded-[12px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23]">
              <button
                type="button"
                onClick={() => setLocationMode('browse')}
                className={`flex-1 py-2.5 px-3 rounded-[9px] text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  locationMode === 'browse'
                    ? 'bg-[#FFFDF9] dark:bg-[#2C211B] text-[#D94204] dark:text-[#FBF5EC] shadow-sm'
                    : 'text-[#57483E] dark:text-[#D4C4B4] hover:text-[#1C1410] dark:hover:text-white'
                }`}
              >
                <Compass className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Explore Karnataka Destinations ({karnatakaDestinations.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setLocationMode('custom')}
                className={`flex-1 py-2.5 px-3 rounded-[9px] text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  locationMode === 'custom'
                    ? 'bg-[#FFFDF9] dark:bg-[#2C211B] text-[#D94204] dark:text-[#FBF5EC] shadow-sm'
                    : 'text-[#57483E] dark:text-[#D4C4B4] hover:text-[#1C1410] dark:hover:text-white'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">I Have a Location Chosen</span>
              </button>
            </div>

            {/* BROWSE MODE: Karnataka Region Filters & Search */}
            {locationMode === 'browse' && (
              <div className="space-y-4">

                {/* Search & Region Pill Tabs */}
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                  {/* Karnataka Region Tabs */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {[
                      { id: 'all', label: 'All Karnataka' },
                      { id: 'old-mysuru', label: 'Bengaluru & Mysuru' },
                      { id: 'malnad', label: 'Malnad' },
                      { id: 'coastal', label: 'Coastal' },
                      { id: 'north', label: 'North Karnataka' },
                      { id: 'central', label: 'Central & Heritage' }
                    ].map((reg) => (
                      <button
                        key={reg.id}
                        type="button"
                        onClick={() => setActiveRegion(reg.id)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-[8px] whitespace-nowrap transition-colors ${
                          activeRegion === reg.id
                            ? 'bg-[#D94204] text-white shadow-sm'
                            : 'bg-[#F3EBE0] dark:bg-[#221914] text-[#57483E] dark:text-[#D4C4B4] border border-[#E2D5C5] dark:border-[#3A2C23]'
                        }`}
                      >
                        {reg.label}
                      </button>
                    ))}
                  </div>

                  {/* Search input */}
                  <div className="relative min-w-[180px]">
                    <Search className="w-3.5 h-3.5 text-[#877568] absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={searchFilter}
                      onChange={(e) => setSearchFilter(e.target.value)}
                      placeholder="Search Karnataka city..."
                      className="w-full h-8 pl-8 pr-3 rounded-[8px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs text-[#1C1410] dark:text-[#FBF5EC] placeholder-[#877568] focus:border-[#D94204]"
                    />
                  </div>
                </div>

                {/* Destinations Cards Grid */}
                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 gap-3 max-h-[420px] overflow-y-auto pr-1">
                  {filteredDestinations.map((dest) => {
                    const isSelected = selectedCity === dest.city;
                    return (
                      <div
                        key={dest.city}
                        onClick={() => setSelectedCity(dest.city)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedCity(dest.city);
                          }
                        }}
                        className={`group relative rounded-[14px] overflow-hidden aspect-[4/3] cursor-pointer border transition-all ${
                          isSelected
                            ? 'border-[#D94204] ring-2 ring-[#D94204]/40 shadow-md'
                            : 'border-[#E2D5C5] dark:border-[#3A2C23] hover:border-[#D94204]/40'
                        }`}
                      >
                        <img
                          src={dest.image}
                          alt={`${dest.city}, Karnataka`}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#110C09]/90 via-[#110C09]/35 to-transparent" />

                        <div className="absolute inset-0 p-3 flex flex-col justify-between text-white">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#110C09]/55 backdrop-blur-sm text-white/90 border border-white/10 truncate">
                              {dest.district}
                            </span>
                            {isSelected && (
                              <span className="w-5 h-5 rounded-full bg-[#D94204] text-white flex items-center justify-center shadow-sm shrink-0">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                          <div>
                            <h4 className="text-base font-semibold text-white font-display leading-tight">
                              {dest.city}
                            </h4>
                            <span className="text-[10px] text-white/80 block line-clamp-1">
                              {dest.venuesCount}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="text-[11px] text-[#877568] dark:text-[#9E8B7C] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                  <span>Have a specific town, campus, or venue in Karnataka? Switch to &ldquo;I Have a Location Chosen&rdquo;.</span>
                </div>
              </div>
            )}

            {/* CUSTOM MODE: Specific Location Within Karnataka */}
            {locationMode === 'custom' && (
              <div className="p-6 rounded-[16px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-[8px] bg-[#D94204]/10 text-[#D94204] dark:text-[#FA5A0F] flex items-center justify-center shrink-0">
                    <Navigation className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                      Your Chosen Location Within Karnataka
                    </h4>
                    <p className="text-xs text-[#877568] dark:text-[#9E8B7C]">
                      Specify your city, neighborhood, resort, campus, or home venue anywhere across Karnataka
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4]">
                    City, Area, or Specific Venue Name (Karnataka)
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#877568] absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={customLocation}
                      onChange={(e) => setCustomLocation(e.target.value)}
                      placeholder="e.g. Sadashivnagar, Bengaluru or Lalitha Mahal, Mysuru or Madikeri, Coorg"
                      className="w-full h-11 pl-10 pr-4 rounded-[10px] bg-[#FFFDF9] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204]"
                    />
                  </div>
                </div>

                {/* Popular Karnataka Hubs */}
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-semibold text-[#877568] dark:text-[#9E8B7C] block">
                    Quick-pick popular event hubs in Karnataka:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {popularAreasInKarnataka.map((area) => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => setCustomLocation(area)}
                        className="px-2.5 py-1 rounded-[6px] bg-[#FFFDF9] dark:bg-[#2C211B] border border-[#E2D5C5] dark:border-[#3A2C23] text-[11px] text-[#57483E] dark:text-[#D4C4B4] hover:border-[#D94204]"
                      >
                        {area}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-[8px] bg-[#FFFDF9] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs text-[#57483E] dark:text-[#D4C4B4] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                  <span>Udhbhava Event Production delivers turnkey services across all 31 districts of Karnataka.</span>
                </div>
              </div>
            )}

            {/* Guest Scale */}
            <div className="p-5 rounded-[16px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23]">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4]">
                  Expected Guest Scale
                </label>
                <span className="text-sm font-bold text-[#D94204] dark:text-[#FA5A0F]">
                  {guestScale} Attendees
                </span>
              </div>
              <input
                type="range"
                min="20"
                max="1000"
                step="10"
                value={guestScale}
                onChange={(e) => setGuestScale(Number(e.target.value))}
                className="w-full accent-[#D94204] h-2 bg-[#E2D5C5] dark:bg-[#3A2C23] rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#877568] dark:text-[#9E8B7C] mt-1">
                <span>20 (Intimate)</span>
                <span>250 (Medium)</span>
                <span>1,000+ (Grand Banquet)</span>
              </div>
            </div>

          </div>

          {/* Right Column: Production Scale & Selection Overview */}
          <div className="lg:col-span-5 space-y-6">

            {/* Production Scale Tiers */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4]">
                Select Event Production Scale
              </label>

              <div className="space-y-2">
                {productionTiers.map((tier) => {
                  const isSelected = selectedBudget === tier.range;
                  return (
                    <button
                      key={tier.range}
                      type="button"
                      onClick={() => setSelectedBudget(tier.range)}
                      className={`w-full p-3.5 rounded-[12px] text-left border transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-[#FFFDF9] dark:bg-[#2C211B] border-[#D94204] ring-1 ring-[#D94204]/30 shadow-sm'
                          : 'bg-[#F3EBE0] dark:bg-[#221914] border-[#E2D5C5] dark:border-[#3A2C23] hover:border-[#D94204]/40'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                            {tier.label}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D94204]/10 text-[#D94204] dark:text-[#FA5A0F]">
                            {tier.badge}
                          </span>
                        </div>
                        <p className="text-xs text-[#877568] dark:text-[#9E8B7C] mt-0.5">
                          {tier.desc}
                        </p>
                      </div>

                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ml-3 ${
                          isSelected
                            ? 'bg-[#D94204] border-[#D94204] text-white'
                            : 'border-[#877568]'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Chosen Location & Scope Summary Card */}
            <div className="p-6 rounded-[16px] bg-[#FFFDF9] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D94204] dark:text-[#FA5A0F]">
                  Active Event Scope
                </span>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#22C55E]/15 text-[#22C55E] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Across Karnataka
                </span>
              </div>

              <div className="space-y-2.5 pt-1 border-t border-[#EAE0D2] dark:border-[#2C211B]">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="text-[#877568]">Celebration Destination:</span>
                  <span className="font-bold text-[#1C1410] dark:text-[#FBF5EC] flex items-center gap-1 text-right">
                    <MapPin className="w-3.5 h-3.5 text-[#D94204] shrink-0" />
                    <span>{effectiveLocation}, Karnataka</span>
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="text-[#877568]">Production Tier:</span>
                  <span className="font-bold text-[#D94204] dark:text-[#FA5A0F] text-right">
                    {selectedBudget.replace(' (Custom Quote)', '')}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="text-[#877568]">Estimated Scale:</span>
                  <span className="font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                    ~{guestScale} Guests
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="text-[#877568]">Pricing:</span>
                  <span className="font-semibold text-[#57483E] dark:text-[#D4C4B4]">
                    Tailored on Consultation
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleApply}
                  className="w-full py-3.5 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] text-white text-xs font-semibold shadow-md transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  <span>Build Full Event Brief for {effectiveLocation}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={buildQuoteWhatsAppUrl({
                    subject: `Event Quote — ${effectiveLocation}, Karnataka`,
                    location: `${effectiveLocation}, Karnataka`,
                    guestCount: guestScale,
                    productionTier: selectedBudget
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-[10px] border border-[#E2D5C5] dark:border-[#3A2C23] bg-[#FAF5EE] dark:bg-[#18110D] hover:border-[#D94204] text-[#1C1410] dark:text-[#FBF5EC] hover:text-[#D94204] dark:hover:text-[#FA5A0F] text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                >
                  <span>Request Direct Quote</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              <p className="text-[11px] text-center text-[#877568] dark:text-[#9E8B7C]">
                Official pricing is tailored directly to your requirements &amp; venue across Karnataka
              </p>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
