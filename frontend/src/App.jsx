import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import EventTypeSelector from './components/EventTypeSelector';
import ServiceGrid from './components/ServiceGrid';
import VenueGrid from './components/VenueGrid';
import WeddingFeature from './components/WeddingFeature';
import CorporateFeature from './components/CorporateFeature';
import HowItWorks from './components/HowItWorks';
import WhyChooseUs from './components/WhyChooseUs';
import LocationBudgetPlanner from './components/LocationBudgetPlanner';
import FinalCTA from './components/FinalCTA';
import ProfileSection from './components/ProfileSection';
import Footer from './components/Footer';

// Modals
import PlanningWizardModal from './components/PlanningWizardModal';
import ManageEventsDrawer from './components/ManageEventsDrawer';
import VenueDetailModal from './components/VenueDetailModal';
import ServiceDetailModal from './components/ServiceDetailModal';
import SearchModal from './components/SearchModal';
import VendorOnboardingModal from './components/VendorOnboardingModal';
import AuthModal from './components/AuthModal';
import CookieConsentBanner from './components/CookieConsentBanner';
import OfflineNotification from './components/OfflineNotification';

import { ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

export default function App() {
  // Theme state
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('udhbhava_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // User Authentication State (Persisted in localStorage)
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('udhbhava_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  // Data states
  const [eventTypes, setEventTypes] = useState([]);
  const [serviceCategories, setServiceCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [venues, setVenues] = useState([]);
  const [planningRequests, setPlanningRequests] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  // Modals & Drawers state
  const [planningModalOpen, setPlanningModalOpen] = useState(false);
  const [userLocation, setUserLocation] = useState('Bengaluru');
  const [userBudget, setUserBudget] = useState('₹10,00,000 – ₹25,00,000');
  const [planningConfig, setPlanningConfig] = useState({
    eventType: 'wedding',
    guestCount: 200,
    services: ['venue', 'decoration', 'catering', 'photography'],
    location: 'Bengaluru',
    budget: '₹10,00,000 – ₹25,00,000'
  });

  const [manageEventsOpen, setManageEventsOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [vendorModalOpen, setVendorModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState('user'); // 'user' | 'vendor'
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [selectedService, setSelectedService] = useState(null);

  // Notification Toast state
  const [toast, setToast] = useState(null);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 4000);
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('udhbhava_user', JSON.stringify(user));
    showToast(`Welcome, ${user.company_name || user.name}!`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('udhbhava_user');
    showToast("Signed out successfully.");
  };

  // Sync dark mode class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('udhbhava_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('udhbhava_theme', 'light');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(prev => !prev);
  };

  // Fetch initial data from backend API
  const fetchData = async () => {
    try {
      const [etRes, catRes, svcRes, venRes, reqRes] = await Promise.all([
        fetch('/api/event-types'),
        fetch('/api/service-categories'),
        fetch('/api/services'),
        fetch('/api/venues'),
        fetch('/api/planning-requests')
      ]);

      if (etRes.ok) setEventTypes(await etRes.json());
      if (catRes.ok) setServiceCategories(await catRes.json());
      if (svcRes.ok) setServices(await svcRes.json());
      if (venRes.ok) setVenues(await venRes.json());
      if (reqRes.ok) setPlanningRequests(await reqRes.json());
      setDataLoaded(true);
    } catch (err) {
      console.error("Error fetching data from API:", err);
    }
  };

  useEffect(() => {
    fetchData();

    // Keyboard shortcut for Search (Cmd+K or Ctrl+K)
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handlers
  const handleOpenPlanning = (overrideType = 'wedding', guestCount = 150, servicesList = null, loc = null, bud = null) => {
    const activeLoc = loc || userLocation;
    const activeBud = bud || userBudget;
    setPlanningConfig({
      eventType: overrideType,
      guestCount: guestCount,
      services: servicesList || ['venue', 'decoration', 'catering', 'photography'],
      location: activeLoc,
      budget: activeBud
    });
    setPlanningModalOpen(true);
  };

  const handleSelectEventType = (slug) => {
    handleOpenPlanning(slug);
  };

  const handleApplyLocationAndBudget = ({ location, budget, guestCount }) => {
    setUserLocation(location);
    setUserBudget(budget);
    showToast(`Destination set to ${location} with budget ${budget}`);
    handleOpenPlanning('wedding', guestCount, null, location, budget);
  };

  const handleSearchResult = (type, item) => {
    if (type === 'event') {
      handleOpenPlanning(item.slug);
    } else if (type === 'venue') {
      // Find full venue object or construct
      const full = venues.find(v => v.id === item.id) || item;
      setSelectedVenue(full);
    } else if (type === 'service') {
      const full = services.find(s => s.id === item.id) || item;
      setSelectedService(full);
    }
  };

  const handlePlanningSubmitted = (newRequest) => {
    setPlanningRequests(prev => [newRequest, ...prev]);
    showToast(`Planning request ${newRequest.reference_no} submitted successfully!`);
  };

  const handleRequestVenueBooking = (venue) => {
    handleOpenPlanning('wedding', 250, ['venue', 'decoration', 'catering']);
    showToast(`Booking inquiry initiated for ${venue.name}`);
  };

  const handleBookService = (service) => {
    handleOpenPlanning('wedding', 150, [service.category_slug, 'venue', 'decoration']);
    showToast(`Inquiry initiated for ${service.title}`);
  };

  const scrollToServices = () => {
    const el = document.getElementById('services');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] dark:bg-[#0D0B10] text-[#17151A] dark:text-[#FAF8FC] font-sans transition-colors duration-200">

      {/* Offline Status Detector & Notification */}
      <OfflineNotification />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-24 right-4 z-50 p-4 rounded-[12px] bg-[#17151A] dark:bg-white text-white dark:text-[#17151A] shadow-2xl flex items-center gap-3 border border-white/10 dark:border-black/10 animate-fade-in text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Main Header / Navigation */}
      <Navbar
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        onOpenPlanning={() => handleOpenPlanning('wedding')}
        onOpenSearch={() => setSearchModalOpen(true)}
        onOpenManageEvents={() => setManageEventsOpen(true)}
        onOpenVendorOnboarding={() => setVendorModalOpen(true)}
        onOpenAuth={() => setAuthModalOpen(true)}
        currentUser={currentUser}
        onLogout={handleLogout}
        activeRequestsCount={planningRequests.length}
      />

      {/* Main Content Container */}
      <main>
        {/* 1. HERO: "What are you planning?" */}
        <Hero
          onStartPlanning={() => handleOpenPlanning('wedding')}
          onExploreServices={scrollToServices}
          onSelectEventType={handleSelectEventType}
        />

        {/* 2. EVENT TYPE SELECTOR: Sophisticated Asymmetrical Grid */}
        <EventTypeSelector
          eventTypes={eventTypes}
          onSelectEvent={handleSelectEventType}
        />

        {/* 3. EVERYTHING YOUR EVENT NEEDS: Services Grid */}
        <ServiceGrid
          services={services}
          categories={serviceCategories}
          onExploreService={(svc) => setSelectedService(svc)}
        />

        {/* 4. FEATURED VENUES: "Find the perfect place" */}
        <VenueGrid
          venues={venues}
          onViewVenue={(ven) => setSelectedVenue(ven)}
        />

        {/* 5. WEDDING FEATURE: Editorial Signature Suite */}
        <WeddingFeature
          onPlanWedding={() => handleOpenPlanning('wedding', 350, ['venue', 'decoration', 'catering', 'photography', 'videography', 'music-dj', 'makeup-styling'])}
        />

        {/* 6. CORPORATE FEATURE: Enterprise & Conference Solutions */}
        <CorporateFeature
          onPlanCorporate={() => handleOpenPlanning('corporate', 200, ['venue', 'event-planning', 'catering', 'videography'])}
        />

        {/* 7. DESTINATION & BUDGET PLANNER */}
        <LocationBudgetPlanner
          onApplyLocationAndBudget={handleApplyLocationAndBudget}
          currentLocation={userLocation}
          currentBudget={userBudget}
        />

        {/* 8. HOW IT WORKS: 4-Step Clean Visual Timeline */}
        <HowItWorks />

        {/* 9. WHY UDHBHAVA: "Everything in one place" */}
        <WhyChooseUs />

        {/* 10. HOMEPAGE PROFILE & ACCOUNT STUDIO (USER & VENDOR WITH LOGOUT) */}
        <ProfileSection
          currentUser={currentUser}
          onLogout={handleLogout}
          onOpenAuth={(tab) => {
            setAuthTab(tab || 'user');
            setAuthModalOpen(true);
          }}
          onOpenManageEvents={() => setManageEventsOpen(true)}
          requestsCount={planningRequests.length}
        />

        {/* 11. FINAL HOMEPAGE CTA: "Let's plan something unforgettable" */}
        <FinalCTA
          onStartPlanning={() => handleOpenPlanning('wedding')}
          onExploreServices={scrollToServices}
        />
      </main>

      {/* Footer */}
      <Footer onSelectEventType={handleSelectEventType} />

      {/* Mobile Sticky Planning Bar (Section 32) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-30 p-3 bg-white/95 dark:bg-[#0D0B10]/95 backdrop-blur-md border-t border-[#E4E2DE] dark:border-[#302936] flex items-center justify-between shadow-lg">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#85818A] dark:text-[#96909C] block">
            What are you planning?
          </span>
          <span className="text-xs font-bold text-[#17151A] dark:text-[#FAF8FC]">
            Bring it together
          </span>
        </div>
        <button
          onClick={() => handleOpenPlanning('wedding')}
          className="h-10 px-5 rounded-[10px] bg-[#7C3AED] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm active:scale-95"
        >
          <span>Start Planning</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Modals & Drawers */}
      <PlanningWizardModal
        isOpen={planningModalOpen}
        onClose={() => setPlanningModalOpen(false)}
        initialEventType={planningConfig.eventType}
        initialGuestCount={planningConfig.guestCount}
        initialServices={planningConfig.services}
        initialLocation={planningConfig.location}
        initialBudget={planningConfig.budget}
        currentUser={currentUser}
        onPlanningSubmitted={handlePlanningSubmitted}
      />

      <ManageEventsDrawer
        isOpen={manageEventsOpen}
        onClose={() => setManageEventsOpen(false)}
        requests={planningRequests}
        onPlanNewEvent={() => handleOpenPlanning('wedding')}
        currentUser={currentUser}
        onOpenAuth={(tab) => {
          setAuthTab(tab || 'user');
          setAuthModalOpen(true);
        }}
        currentUser={currentUser}
        onOpenAuth={(tab) => {
          setAuthTab(tab || 'user');
          setAuthModalOpen(true);
        }}
      />

      <VenueDetailModal
        venue={selectedVenue}
        onClose={() => setSelectedVenue(null)}
        onRequestVenueBooking={handleRequestVenueBooking}
      />

      <ServiceDetailModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onBookService={handleBookService}
      />

      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        onSelectResult={handleSearchResult}
      />

      <VendorOnboardingModal
        isOpen={vendorModalOpen}
        onClose={() => setVendorModalOpen(false)}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialTab={authTab}
        onLoginSuccess={handleLoginSuccess}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Cookie Policy & Preferences Consent Banner */}
      <CookieConsentBanner />

    </div>
  );
}
