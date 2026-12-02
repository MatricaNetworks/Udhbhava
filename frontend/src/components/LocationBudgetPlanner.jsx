import React, { useState } from 'react';
import {
  MapPin,
  IndianRupee,
  Sparkles,
  ArrowRight,
  Check,
  Building2,
  Navigation,
  Compass,
  CheckCircle2,
  Search,
  Filter,
  ArrowUpRight
} from 'lucide-react';
import { buildQuoteWhatsAppUrl } from '../utils/contact';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80';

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

  // Comprehensive verified list of Indian event destinations across all regions of India
  const allIndianDestinations = [
    // South India
    {
      city: 'Bengaluru',
      state: 'Karnataka',
      region: 'south',
      tag: 'Garden Villas & Modern Tech Luxury',
      venuesCount: '160+ Venues',
      image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Hyderabad',
      state: 'Telangana',
      region: 'south',
      tag: 'Nizami Heritage Palaces & Charminar Courtyards',
      venuesCount: '115+ Venues',
      image: 'https://images.unsplash.com/photo-1572445271230-a78b5944a659?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Chennai',
      state: 'Tamil Nadu',
      region: 'south',
      tag: 'East Coast Road Beach Resorts & Classical Mandapams',
      venuesCount: '95+ Venues',
      image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Kochi & Backwaters',
      state: 'Kerala',
      region: 'south',
      tag: 'Lagoon Waterfronts, Houseboats & Coconut Groves',
      venuesCount: '75+ Venues',
      image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Mysuru & Coorg',
      state: 'Karnataka',
      region: 'south',
      tag: 'Coffee Estate Manors & Royal Heritage Halls',
      venuesCount: '50+ Venues',
      image: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Coimbatore & Tiruppur',
      state: 'Tamil Nadu',
      region: 'south',
      tag: 'Western Ghat Foot-Hill Banquets & Modern Convention Centers',
      venuesCount: '45+ Venues',
      image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Madurai',
      state: 'Tamil Nadu',
      region: 'south',
      tag: 'Temple City Heritage Mandapams & Courtyard Lawns',
      venuesCount: '40+ Venues',
      image: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Visakhapatnam',
      state: 'Andhra Pradesh',
      region: 'south',
      tag: 'Bay of Bengal Beachfront Lawns & Coastal Banquets',
      venuesCount: '40+ Venues',
      image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Vijayawada & Amaravati',
      state: 'Andhra Pradesh',
      region: 'south',
      tag: 'Krishna River Waterfronts & Grand Convention Halls',
      venuesCount: '35+ Venues',
      image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Thiruvananthapuram & Kovalam',
      state: 'Kerala',
      region: 'south',
      tag: 'Cliff-Edge Arabian Sea Resorts & Travancore Heritage Halls',
      venuesCount: '40+ Venues',
      image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Mangaluru & Udupi',
      state: 'Karnataka',
      region: 'south',
      tag: 'Coastal Coconut Lawns & Traditional Coastal Mandapams',
      venuesCount: '35+ Venues',
      image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Puducherry',
      state: 'Puducherry (UT)',
      region: 'south',
      tag: 'French Colonial Mansions & Promenade Beach Lawns',
      venuesCount: '30+ Venues',
      image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80'
    },

    // West India
    {
      city: 'Mumbai',
      state: 'Maharashtra',
      region: 'west',
      tag: 'Seafront 5-Star Banquets & High-Energy Soirées',
      venuesCount: '145+ Venues',
      image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Goa',
      state: 'Goa (North & South)',
      region: 'west',
      tag: 'Beachside Resorts, Cliffside Lawns & Sunset decks',
      venuesCount: '85+ Venues',
      image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Pune',
      state: 'Maharashtra',
      region: 'west',
      tag: 'Boutique Farmhouses & Industrial Banquet Spaces',
      venuesCount: '80+ Venues',
      image: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Ahmedabad & Gandhinagar',
      state: 'Gujarat',
      region: 'west',
      tag: 'Grand Party Plots, Riverfront Lawns & Heritage Havelis',
      venuesCount: '90+ Venues',
      image: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Surat',
      state: 'Gujarat',
      region: 'west',
      tag: 'Diamond City Luxury Banquet Hubs & Tapi Riverside Plots',
      venuesCount: '50+ Venues',
      image: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Vadodara & Rajkot',
      state: 'Gujarat',
      region: 'west',
      tag: 'Gaekwad Royal Heritage Estates & Celebratory Party Lawns',
      venuesCount: '45+ Venues',
      image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Alibaug & Lonavala',
      state: 'Maharashtra',
      region: 'west',
      tag: 'Private Luxury Villas & Sahyadri Mountain Estates',
      venuesCount: '45+ Venues',
      image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Nagpur & Nashik',
      state: 'Maharashtra',
      region: 'west',
      tag: 'Vineyard Lawns, Wine Country Estates & Grand Central Banquets',
      venuesCount: '45+ Venues',
      image: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=600&q=80'
    },

    // North India
    {
      city: 'Delhi NCR',
      state: 'Delhi / Gurugram / Noida',
      region: 'north',
      tag: 'Palatial Chattarpur Farmhouses & Plenary Expo Halls',
      venuesCount: '190+ Venues',
      image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Jaipur',
      state: 'Rajasthan',
      region: 'north',
      tag: 'Regal Forts, Sandstone Havelis & Royal Processions',
      venuesCount: '95+ Venues',
      image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Udaipur',
      state: 'Rajasthan',
      region: 'north',
      tag: 'Lake Pichola Palaces & Romantic Island Celebrations',
      venuesCount: '65+ Venues',
      image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Jodhpur & Jaisalmer',
      state: 'Rajasthan',
      region: 'north',
      tag: 'Mehrangarh Fort Vistas & Golden Sand Dune Camps',
      venuesCount: '55+ Venues',
      image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Agra & Mathura',
      state: 'Uttar Pradesh',
      region: 'north',
      tag: 'Mughal Architectural Terraces & Heritage Banquets',
      venuesCount: '45+ Venues',
      image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Amritsar & Punjab',
      state: 'Punjab / Haryana',
      region: 'north',
      tag: 'Golden City Heritage Haveli Lawns & Sangeet Resorts',
      venuesCount: '70+ Venues',
      image: 'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Chandigarh & Mohali',
      state: 'Chandigarh (UT) / Punjab',
      region: 'north',
      tag: 'Modern Architectural Lawns & Shivalik Hill Resorts',
      venuesCount: '60+ Venues',
      image: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Dehradun, Mussoorie & Rishikesh',
      state: 'Uttarakhand',
      region: 'north',
      tag: 'Ganga Riverside Lawns & Pine Ridge Sanctuaries',
      venuesCount: '50+ Venues',
      image: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Shimla & Manali',
      state: 'Himachal Pradesh',
      region: 'north',
      tag: 'Snow-Capped Cedar Glades & Colonial Cottages',
      venuesCount: '35+ Venues',
      image: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Varanasi & Lucknow',
      state: 'Uttar Pradesh',
      region: 'north',
      tag: 'Ancient Ganga Ghat Havelis & Awadhi Dastarkhwans',
      venuesCount: '65+ Venues',
      image: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Srinagar & Jammu',
      state: 'Jammu & Kashmir',
      region: 'north',
      tag: 'Dal Lake Shikara Houseboats, Chinar Lawns & Valley Resorts',
      venuesCount: '30+ Venues',
      image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80'
    },

    // East & Northeast India
    {
      city: 'Kolkata',
      state: 'West Bengal',
      region: 'east',
      tag: 'Colonial Mansions, Ganges Terraces & Grand Banquets',
      venuesCount: '85+ Venues',
      image: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Bhubaneswar & Puri',
      state: 'Odisha',
      region: 'east',
      tag: 'Temple City Heritage Courtyards & Golden Beach Resorts',
      venuesCount: '40+ Venues',
      image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Patna & Gaya',
      state: 'Bihar',
      region: 'east',
      tag: 'Magadh Heritage Convention Centres & Riverside Lawns',
      venuesCount: '35+ Venues',
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Ranchi & Jamshedpur',
      state: 'Jharkhand',
      region: 'east',
      tag: 'Waterfalls, Forest Hill Resorts & Industrial Luxury Clubs',
      venuesCount: '30+ Venues',
      image: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Shillong & Guwahati',
      state: 'Meghalaya / Assam',
      region: 'east',
      tag: 'Brahmaputra Waterfronts & Highland Pine Resorts',
      venuesCount: '35+ Venues',
      image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Siliguri & Darjeeling',
      state: 'West Bengal',
      region: 'east',
      tag: 'Tea Estate Bungalows & Kanchenjunga Mountain Views',
      venuesCount: '30+ Venues',
      image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80'
    },

    // Central India
    {
      city: 'Indore & Ujjain',
      state: 'Madhya Pradesh',
      region: 'central',
      tag: 'Holkar Heritage Villas & Malwa Celebration Plots',
      venuesCount: '55+ Venues',
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Bhopal',
      state: 'Madhya Pradesh',
      region: 'central',
      tag: 'City of Lakes Waterfront Lawns & Nawabi Heritage Banquets',
      venuesCount: '40+ Venues',
      image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Gwalior & Jabalpur',
      state: 'Madhya Pradesh',
      region: 'central',
      tag: 'Scindia Palace Vistas & Narmada Marble Rock Resorts',
      venuesCount: '35+ Venues',
      image: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=600&q=80'
    },
    {
      city: 'Raipur & Bilaspur',
      state: 'Chhattisgarh',
      region: 'central',
      tag: 'Central India Mega Resorts & State-of-the-Art Lawns',
      venuesCount: '30+ Venues',
      image: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=600&q=80'
    }
  ];

  const popularAreasInIndia = [
    'Bengaluru, Karnataka',
    'Sadashivnagar, Bengaluru',
    'Indiranagar, Bengaluru',
    'Whitefield, Bengaluru',
    'Mumbai, Maharashtra',
    'Bandra West, Mumbai',
    'Worli Sea Face, Mumbai',
    'Juhu Beach, Mumbai',
    'Delhi NCR, Delhi',
    'Chattarpur, Delhi',
    'Golf Course Road, Gurugram',
    'Noida Expressway, UP',
    'Hyderabad, Telangana',
    'Banjara Hills, Hyderabad',
    'Gachibowli, Hyderabad',
    'Jubilee Hills, Hyderabad',
    'Chennai, Tamil Nadu',
    'ECR / OMR, Chennai',
    'Kolkata, West Bengal',
    'New Town / Salt Lake, Kolkata',
    'Jaipur, Rajasthan',
    'Amer / Kukas, Jaipur',
    'Udaipur, Rajasthan',
    'Lake Pichola, Udaipur',
    'Goa (North & South)',
    'Candolim Beach, Goa',
    'Cavelossim Beach, Goa',
    'Pune, Maharashtra',
    'Koregaon Park, Pune',
    'Kochi, Kerala',
    'Fort Kochi / Kumarakom, Kerala',
    'Ahmedabad, Gujarat',
    'SG Highway, Ahmedabad',
    'Surat, Gujarat',
    'Chandigarh & Mohali',
    'Amritsar, Punjab',
    'Lucknow, Uttar Pradesh',
    'Gomti Nagar, Lucknow',
    'Varanasi, Uttar Pradesh',
    'Assi Ghat, Varanasi',
    'Dehradun & Mussoorie, Uttarakhand',
    'Rishikesh, Uttarakhand',
    'Shimla & Manali, Himachal Pradesh',
    'Indore, Madhya Pradesh',
    'Bhopal, Madhya Pradesh',
    'Visakhapatnam, Andhra Pradesh',
    'Bhubaneswar & Puri, Odisha',
    'Guwahati & Shillong, Assam/Meghalaya',
    'Srinagar, Jammu & Kashmir',
    'Patna, Bihar',
    'Ranchi, Jharkhand',
    'Raipur, Chhattisgarh'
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

  // Filtering destinations
  const filteredDestinations = allIndianDestinations.filter(d => {
    const matchesRegion = activeRegion === 'all' || d.region === activeRegion;
    const matchesSearch = searchFilter === '' ||
      d.city.toLowerCase().includes(searchFilter.toLowerCase()) ||
      d.state.toLowerCase().includes(searchFilter.toLowerCase()) ||
      d.tag.toLowerCase().includes(searchFilter.toLowerCase());
    return matchesRegion && matchesSearch;
  });

  const effectiveLocation = locationMode === 'custom' && customLocation.trim()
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
            <span>Destinations &amp; Production Scope</span>
            <span className="w-6 h-[1.5px] bg-[#D94204] dark:bg-[#FA5A0F]" />
          </div>

          <h2 className="section-headline text-[#1C1410] dark:text-[#FBF5EC]">
            Where is your <span className="italic text-[#D94204] dark:text-[#FA5A0F]">celebration?</span>
          </h2>

          <p className="text-base md:text-lg text-[#57483E] dark:text-[#D4C4B4] mt-2">
            Select your city or enter your exact venue and choose your production scale — custom quotations are prepared on consultation.
          </p>
        </div>

        {/* Two-Column Grid: Location Exploration on Left, Budget & Scope on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Column: Pan-India Location Selector */}
          <div className="lg:col-span-7 space-y-5">

            {/* Mode Switcher */}
            <div className="flex flex-col min-[440px]:flex-row items-stretch min-[440px]:items-center gap-1.5 p-1.5 rounded-[12px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23]">
              <button
                type="button"
                onClick={() => setLocationMode('browse')}
                className={`flex-1 py-2.5 px-3 rounded-[9px] text-xs font-bold transition-all flex items-center justify-center gap-2 ${locationMode === 'browse'
                  ? 'bg-white dark:bg-[#2C211B] text-[#D94204] dark:text-[#FBF5EC] shadow-sm'
                  : 'text-[#57483E] dark:text-[#D4C4B4] hover:text-[#1C1410] dark:hover:text-white'
                  }`}
              >
                <Compass className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Explore Indian Destinations ({allIndianDestinations.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setLocationMode('custom')}
                className={`flex-1 py-2.5 px-3 rounded-[9px] text-xs font-bold transition-all flex items-center justify-center gap-2 ${locationMode === 'custom'
                  ? 'bg-white dark:bg-[#2C211B] text-[#D94204] dark:text-[#FBF5EC] shadow-sm'
                  : 'text-[#57483E] dark:text-[#D4C4B4] hover:text-[#1C1410] dark:hover:text-white'
                  }`}
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">I Have a Location Chosen</span>
              </button>
            </div>

            {/* BROWSE MODE: Region Filters & Search */}
            {locationMode === 'browse' && (
              <div className="space-y-4">

                {/* Search & Region Pill Tabs */}
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                  {/* Region Tabs */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {[
                      { id: 'all', label: 'All India' },
                      { id: 'south', label: 'South India' },
                      { id: 'west', label: 'West India' },
                      { id: 'north', label: 'North India' },
                      { id: 'east', label: 'East & Northeast' },
                      { id: 'central', label: 'Central India' }
                    ].map(reg => (
                      <button
                        key={reg.id}
                        type="button"
                        onClick={() => setActiveRegion(reg.id)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-[8px] whitespace-nowrap transition-colors ${activeRegion === reg.id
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
                      placeholder="Search Indian destination..."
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
                        className={`group relative rounded-[14px] overflow-hidden aspect-[4/3] cursor-pointer border transition-all ${isSelected
                          ? 'border-[#D94204] ring-2 ring-[#D94204]/40 shadow-md'
                          : 'border-[#E2D5C5] dark:border-[#3A2C23] hover:border-[#D94204]/40'
                          }`}
                      >
                        <img
                          src={dest.image}
                          alt={dest.city}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

                        <div className="absolute inset-0 p-3 flex flex-col justify-between text-white">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-sm text-white/90 border border-white/10">
                              {dest.state}
                            </span>
                            {isSelected && (
                              <span className="w-5 h-5 rounded-full bg-[#D94204] text-white flex items-center justify-center shadow-sm">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-white font-display">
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
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E]" />
                  <span>Have an exact local area or venue chosen? Switch to "I Have a Location Chosen".</span>
                </div>
              </div>
            )}

            {/* CUSTOM MODE: Specific Location Chosen */}
            {locationMode === 'custom' && (
              <div className="p-6 rounded-[16px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-[8px] bg-[#D94204]/10 text-[#D94204] dark:text-[#FA5A0F] flex items-center justify-center">
                    <Navigation className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                      Your Chosen Location Within India
                    </h4>
                    <p className="text-xs text-[#877568] dark:text-[#9E8B7C]">
                      Specify your city, neighborhood, resort or home address anywhere across India
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4]">
                    City, Area, or Specific Venue Name (India)
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#877568] absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={customLocation}
                      onChange={(e) => setCustomLocation(e.target.value)}
                      placeholder="e.g. Sadashivnagar, Bengaluru or Taj West End or Juhu, Mumbai"
                      className="w-full h-11 pl-10 pr-4 rounded-[10px] bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204]"
                    />
                  </div>
                </div>

                {/* Popular Indian Neighborhoods & Hubs */}
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-semibold text-[#877568] dark:text-[#9E8B7C] block">
                    Quick-pick popular event hubs in India:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {popularAreasInIndia.map((area) => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => setCustomLocation(area)}
                        className="px-2.5 py-1 rounded-[6px] bg-white dark:bg-[#2C211B] border border-[#E2D5C5] dark:border-[#3A2C23] text-[11px] text-[#57483E] dark:text-[#D4C4B4] hover:border-[#D94204]"
                      >
                        {area}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-[8px] bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs text-[#57483E] dark:text-[#D4C4B4] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                  <span>Udhbhava concierges operate across all 28 States and 8 Union Territories in India.</span>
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
                      className={`w-full p-3.5 rounded-[12px] text-left border transition-all flex items-center justify-between ${isSelected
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

                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ml-3 ${isSelected ? 'bg-[#D94204] border-[#D94204] text-white' : 'border-[#877568]'
                        }`}>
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
                  Custom Quote
                </span>
              </div>

              <div className="space-y-2.5 pt-1 border-t border-[#EAE0D2] dark:border-[#2C211B]">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="text-[#877568]">Celebration Destination:</span>
                  <span className="font-bold text-[#1C1410] dark:text-[#FBF5EC] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#D94204]" />
                    {effectiveLocation}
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
                    subject: `Event Quote — ${effectiveLocation}`,
                    location: effectiveLocation,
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
                Official pricing is tailored directly to your requirements &amp; venue
              </p>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
