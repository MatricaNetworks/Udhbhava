import React, { useState, useEffect, useRef } from 'react';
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

// Modals & Portals
import PlanningWizardModal from './components/PlanningWizardModal';
import ManageEventsDrawer from './components/ManageEventsDrawer';
import VenueDetailModal from './components/VenueDetailModal';
import ServiceDetailModal from './components/ServiceDetailModal';
import SearchModal from './components/SearchModal';
import VendorOnboardingModal from './components/VendorOnboardingModal';
import AuthModal from './components/AuthModal';
import CookieConsentBanner from './components/CookieConsentBanner';
import OfflineNotification from './components/OfflineNotification';
import EntryAuthGate from './components/EntryAuthGate';
import StaffLoginScreen from './components/StaffLoginScreen';
import AdminPortal from './components/AdminPortal';
import SuperAdminPortal from './components/SuperAdminPortal';
import LeadWorkspace from './components/LeadWorkspace';
import IncomingCallToast from './components/IncomingCallToast';
import { startRingtone, stopRingtone } from './utils/callAudio';

import { ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  apiFetch,
  buildWsUrl,
  clearAuthSession,
  getStoredToken,
  getStoredUser,
  saveAuthSession,
} from './utils/api';

export default function App() {
  const [routePath, setRoutePath] = useState(() => window.location.pathname || '/');

  // Theme state
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('udhbhava_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Authoritative Session State (requires both user object and JWT token)
  const [currentUser, setCurrentUser] = useState(() => {
    const token = getStoredToken();
    const user = getStoredUser();
    return token && user ? user : null;
  });

  // Catalog & Lead Data States
  const [eventTypes, setEventTypes] = useState([]);
  const [serviceCategories, setServiceCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [venues, setVenues] = useState([]);
  const [planningRequests, setPlanningRequests] = useState([]);

  // Modals & Drawers state
  const [planningModalOpen, setPlanningModalOpen] = useState(false);
  const [userLocation, setUserLocation] = useState('Bengaluru');
  const [userBudget, setUserBudget] = useState('Signature Production (Custom Quote)');
  const [planningConfig, setPlanningConfig] = useState({
    eventType: 'wedding',
    guestCount: 200,
    services: ['venue', 'decoration', 'catering', 'photography'],
    location: 'Bengaluru',
    budget: 'Signature Production (Custom Quote)',
    venuePreference: '',
  });

  const [manageEventsOpen, setManageEventsOpen] = useState(false);
  const [activeWorkspaceLeadId, setActiveWorkspaceLeadId] = useState(null);
  const activeWorkspaceLeadIdRef = useRef(null);
  activeWorkspaceLeadIdRef.current = activeWorkspaceLeadId;
  const [incomingCall, setIncomingCall] = useState(null);
  const [acceptedCallPayload, setAcceptedCallPayload] = useState(null);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [vendorModalOpen, setVendorModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState('user');
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [pendingIntent, setPendingIntent] = useState(null);
  const [authNotice, setAuthNotice] = useState('');

  const [toast, setToast] = useState(null);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 4000);
  };

  const navigateTo = (path) => {
    window.history.pushState({}, '', path);
    setRoutePath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToAuthPage = (mode = 'host', notice = '') => {
    setAuthNotice(notice);
    navigateTo(mode === 'host' ? '/signup' : '/signin');
  };

  useEffect(() => {
    const onPop = () => setRoutePath(window.location.pathname || '/');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Verify stored token against backend on initial mount
  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;
    apiFetch('/api/auth/me')
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setCurrentUser(data.user);
            saveAuthSession(token, data.user);
          }
        } else {
          clearAuthSession();
          setCurrentUser(null);
        }
      })
      .catch(() => {});
  }, []);

  const handleLoginSuccess = (user, token) => {
    if (token) saveAuthSession(token, user);
    setCurrentUser(user);
    setAuthNotice('');

    if (user.role === 'user' || user.role === 'vendor') {
      if (routePath === '/signin' || routePath === '/signup') {
        navigateTo('/');
      }
      if (pendingIntent?.type === 'planning' && pendingIntent.config) {
        setPlanningConfig(pendingIntent.config);
        setPlanningModalOpen(true);
      } else if (pendingIntent?.type === 'events') {
        setManageEventsOpen(true);
      }
      setPendingIntent(null);
      showToast(`Welcome, ${user.name}!`);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    setCurrentUser(null);
    setPlanningRequests([]);
    setActiveWorkspaceLeadId(null);
    setManageEventsOpen(false);
    if (routePath === '/admin' || routePath === '/oversight') {
      navigateTo('/');
    }
    showToast('Signed out successfully.');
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

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  // Fetch catalog & user's own leads when authenticated
  const fetchCatalogAndLeads = async () => {
    try {
      const [etRes, catRes, svcRes, venRes] = await Promise.all([
        fetch('/api/event-types'),
        fetch('/api/service-categories'),
        fetch('/api/services'),
        fetch('/api/venues'),
      ]);
      if (etRes.ok) setEventTypes(await etRes.json());
      if (catRes.ok) setServiceCategories(await catRes.json());
      if (svcRes.ok) setServices(await svcRes.json());
      if (venRes.ok) setVenues(await venRes.json());

      if (getStoredToken() && currentUser && currentUser.role === 'user') {
        const leadsRes = await apiFetch('/api/leads');
        if (leadsRes.ok) {
          setPlanningRequests(await leadsRes.json());
        }
      }
    } catch (err) {
      console.error('Error fetching data from API:', err);
    }
  };

  useEffect(() => {
    fetchCatalogAndLeads();
  }, [currentUser?.id, currentUser?.role]);

  // Global user WebSocket for live incoming Audio/Video calls & quote/message updates
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'user' || !getStoredToken()) return;
    let unmounted = false;
    let ws = null;
    let reconnectTimer = null;

    const connectUserFeed = () => {
      if (unmounted) return;
      ws = new WebSocket(buildWsUrl('/ws/user-feed'));
      ws.onmessage = (ev) => {
        try {
          const pkt = JSON.parse(ev.data);
          if (pkt.type === 'call_invite' && pkt.data?.caller_role !== 'user') {
            if (activeWorkspaceLeadIdRef.current !== pkt.data.lead_id) {
              setIncomingCall(pkt.data);
              startRingtone();
            }
            return;
          }
          if (
            ['call_dismiss', 'call_cancel', 'call_reject', 'call_end'].includes(pkt.type) &&
            pkt.data?.call_id
          ) {
            setIncomingCall((cur) => {
              if (cur && cur.call_id === pkt.data.call_id) {
                stopRingtone();
                return null;
              }
              return cur;
            });
            return;
          }
          if (pkt?.data?.lead) {
            const updated = pkt.data.lead;
            setPlanningRequests((prev) =>
              prev.map((r) => (r.id === updated.id ? { ...r, ...updated } : r))
            );
          }
        } catch {
          // Ignore
        }
      };
      ws.onclose = () => {
        if (!unmounted) reconnectTimer = setTimeout(connectUserFeed, 2500);
      };
    };

    connectUserFeed();
    return () => {
      unmounted = true;
      stopRingtone();
      if (reconnectTimer) clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, [currentUser?.id, currentUser?.role]);

  const handleAcceptGlobalCall = (callData) => {
    stopRingtone();
    setIncomingCall(null);
    setAcceptedCallPayload({ ...callData, autoAccept: true });
    setActiveWorkspaceLeadId(callData.lead_id);
  };

  const handleDeclineGlobalCall = async (callData) => {
    stopRingtone();
    setIncomingCall(null);
    await apiFetch(`/api/leads/${callData.lead_id}/calls/signal`, {
      method: 'POST',
      body: JSON.stringify({
        type: 'call_reject',
        call_id: callData.call_id,
        media_type: callData.media_type,
      }),
    }).catch(() => {});
  };

  useEffect(() => {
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
  const handleOpenPlanning = (
    overrideType = 'wedding',
    guestCount = 150,
    servicesList = null,
    loc = null,
    bud = null,
    venuePref = ''
  ) => {
    const activeLoc = loc || userLocation;
    const activeBud = bud || userBudget;
    const nextConfig = {
      eventType: overrideType,
      guestCount,
      services: servicesList || ['venue', 'decoration', 'catering', 'photography'],
      location: activeLoc,
      budget: activeBud,
      venuePreference: venuePref,
    };

    if (!currentUser) {
      setPendingIntent({ type: 'planning', config: nextConfig });
      goToAuthPage(
        'host',
        'Please sign up or sign in to proceed with event planning, map disclosure, and quotation.'
      );
      return;
    }

    setPlanningConfig(nextConfig);
    setPlanningModalOpen(true);
  };

  const handleOpenManageEvents = () => {
    if (!currentUser) {
      setPendingIntent({ type: 'events' });
      goToAuthPage('returning', 'Sign in or sign up to view your planned events and live quote workspaces.');
      return;
    }
    setManageEventsOpen(true);
  };

  const handleSelectEventType = (slug) => handleOpenPlanning(slug);

  const handleApplyLocationAndBudget = ({ location, budget, guestCount }) => {
    setUserLocation(location);
    setUserBudget(budget);
    handleOpenPlanning('wedding', guestCount, null, location, budget);
  };

  const handleSearchResult = (type, item) => {
    if (type === 'event') {
      handleOpenPlanning(item.slug);
    } else if (type === 'venue') {
      const full = venues.find((v) => v.id === item.id) || item;
      setSelectedVenue(full);
    } else if (type === 'service') {
      const full = services.find((s) => s.id === item.id) || item;
      setSelectedService(full);
    }
  };

  const handlePlanningSubmitted = (newRequest) => {
    setPlanningRequests((prev) => [newRequest, ...prev]);
    showToast(`Lead ${newRequest.reference_no} created! Live negotiation channel ready.`);
  };

  const handleRequestVenueBooking = (venue) => {
    handleOpenPlanning('wedding', 250, ['venue', 'decoration', 'catering'], venue.city, null, venue.name);
    showToast(`Pin exact location & date for ${venue.name}`);
  };

  const handleBookService = (service) => {
    handleOpenPlanning('wedding', 150, [service.category_slug, 'venue', 'decoration'], service.city);
    showToast(`Pin exact event details for ${service.title}`);
  };

  const scrollToServices = () => {
    const el = document.getElementById('services');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // ==================== ROLE-BASED & ROUTE-BASED PORTAL GATING ====================

  if (currentUser?.role === 'super_admin') {
    return <SuperAdminPortal currentUser={currentUser} onLogout={handleLogout} />;
  }

  if (currentUser?.role === 'admin') {
    return <AdminPortal currentUser={currentUser} onLogout={handleLogout} />;
  }

  if (routePath === '/oversight') {
    return (
      <StaffLoginScreen
        portalMode="oversight"
        onLoginSuccess={handleLoginSuccess}
        onBackToSite={() => navigateTo('/')}
      />
    );
  }

  if (routePath === '/admin') {
    return (
      <StaffLoginScreen
        portalMode="admin"
        onLoginSuccess={handleLoginSuccess}
        onBackToSite={() => navigateTo('/')}
      />
    );
  }

  // Dedicated Sign In / Sign Up page when guest chooses to proceed
  if (!currentUser && (routePath === '/signin' || routePath === '/signup')) {
    return (
      <EntryAuthGate
        initialMode={routePath === '/signin' ? 'returning' : 'host'}
        pendingNotice={authNotice}
        onLoginSuccess={handleLoginSuccess}
        onBackToExplore={() => {
          setPendingIntent(null);
          setAuthNotice('');
          navigateTo('/');
        }}
        onGoToOperations={() => navigateTo('/admin')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF5EE] dark:bg-[#110C09] text-[#1C1410] dark:text-[#FBF5EC] font-sans transition-colors duration-200">
      <OfflineNotification />

      {toast && (
        <div className="fixed top-24 right-4 z-50 p-4 rounded-[12px] bg-[#1C1410] dark:bg-white text-white dark:text-[#1C1410] shadow-2xl flex items-center gap-3 border border-white/10 dark:border-black/10 animate-fade-in text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
          <span>{toast}</span>
        </div>
      )}

      <Navbar
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        onOpenPlanning={() => handleOpenPlanning('wedding')}
        onOpenSearch={() => setSearchModalOpen(true)}
        onOpenManageEvents={handleOpenManageEvents}
        onOpenVendorOnboarding={() => setVendorModalOpen(true)}
        onOpenAuth={() => goToAuthPage('returning')}
        currentUser={currentUser}
        onLogout={handleLogout}
        activeRequestsCount={planningRequests.length}
      />

      <main>
        <Hero
          onStartPlanning={() => handleOpenPlanning('wedding')}
          onExploreServices={scrollToServices}
          onSelectEventType={handleSelectEventType}
        />

        <EventTypeSelector eventTypes={eventTypes} onSelectEvent={handleSelectEventType} />

        <ServiceGrid
          services={services}
          categories={serviceCategories}
          onExploreService={(svc) => setSelectedService(svc)}
        />

        <VenueGrid venues={venues} onViewVenue={(ven) => setSelectedVenue(ven)} />

        <WeddingFeature
          onPlanWedding={() =>
            handleOpenPlanning('wedding', 350, [
              'venue',
              'decoration',
              'catering',
              'photography',
              'videography',
              'music-dj',
              'makeup-styling',
            ])
          }
        />

        <CorporateFeature
          onPlanCorporate={() =>
            handleOpenPlanning('corporate', 200, ['venue', 'event-planning', 'catering', 'videography'])
          }
        />

        <LocationBudgetPlanner
          onApplyLocationAndBudget={handleApplyLocationAndBudget}
          currentLocation={userLocation}
          currentBudget={userBudget}
        />

        <HowItWorks />

        <WhyChooseUs />

        <ProfileSection
          currentUser={currentUser}
          onLogout={handleLogout}
          onOpenAuth={(tab) => {
            if (tab === 'vendor') {
              setAuthTab('vendor');
              setAuthModalOpen(true);
            } else {
              goToAuthPage('host');
            }
          }}
          onOpenManageEvents={handleOpenManageEvents}
          onStartPlanning={() => handleOpenPlanning('wedding')}
          requestsCount={planningRequests.length}
        />

        <FinalCTA
          onStartPlanning={() => handleOpenPlanning('wedding')}
          onExploreServices={scrollToServices}
        />
      </main>

      <Footer onSelectEventType={handleSelectEventType} />

      {/* Mobile Sticky Planning Bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-30 p-3 bg-white/95 dark:bg-[#110C09]/95 backdrop-blur-md border-t border-[#E2D5C5] dark:border-[#3A2C23] flex items-center justify-between shadow-lg">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#877568] dark:text-[#9E8B7C] block">
            What are you planning?
          </span>
          <span className="text-xs font-bold text-[#1C1410] dark:text-[#FBF5EC]">
            Pin Venue &amp; Quote Live
          </span>
        </div>
        <button
          onClick={() => handleOpenPlanning('wedding')}
          className="h-10 px-5 rounded-[10px] bg-[#D94204] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm active:scale-95"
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
        initialVenuePreference={planningConfig.venuePreference}
        currentUser={currentUser}
        onPlanningSubmitted={handlePlanningSubmitted}
        onOpenWorkspace={(leadId) => setActiveWorkspaceLeadId(leadId)}
      />

      <ManageEventsDrawer
        isOpen={manageEventsOpen}
        onClose={() => setManageEventsOpen(false)}
        requests={planningRequests}
        onPlanNewEvent={() => handleOpenPlanning('wedding')}
        onOpenWorkspace={(leadId) => setActiveWorkspaceLeadId(leadId)}
        currentUser={currentUser}
        onOpenAuth={() => goToAuthPage('returning')}
      />

      {activeWorkspaceLeadId && (
        <LeadWorkspace
          leadId={activeWorkspaceLeadId}
          mode="user"
          currentUser={currentUser}
          initialIncomingCall={acceptedCallPayload}
          onClose={() => {
            setActiveWorkspaceLeadId(null);
            setAcceptedCallPayload(null);
            fetchCatalogAndLeads();
          }}
          onLeadUpdated={(updated) => {
            setPlanningRequests((prev) =>
              prev.map((r) => (r.id === updated.id ? { ...r, ...updated } : r))
            );
          }}
        />
      )}

      <IncomingCallToast
        incomingCall={incomingCall}
        onAccept={handleAcceptGlobalCall}
        onDecline={handleDeclineGlobalCall}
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

      <VendorOnboardingModal isOpen={vendorModalOpen} onClose={() => setVendorModalOpen(false)} />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialTab={authTab}
        onLoginSuccess={handleLoginSuccess}
      />

      <CookieConsentBanner />
    </div>
  );
}
