import React, { useState } from 'react';
import {
  Search,
  Sun,
  Moon,
  Menu,
  X,
  CalendarCheck,
  User,
  BriefcaseBusiness,
  ArrowRight,
  ChevronDown,
  LogOut,
  ShieldCheck,
  MapPin,
  ArrowUpRight
} from 'lucide-react';
import { OFFICE_CONTACT } from '../utils/contact';

const OFFICE_MAPS_URL = OFFICE_CONTACT.mapsUrl;

export default function Navbar({
  darkMode,
  toggleDarkMode,
  onOpenPlanning,
  onOpenSearch,
  onOpenManageEvents,
  onOpenVendorOnboarding,
  onOpenAuth,
  currentUser = null,
  onLogout = () => {},
  activeRequestsCount = 0
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#FAF5EE]/94 dark:bg-[#110C09]/94 border-b border-[#E2D5C5] dark:border-[#3A2C23] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-6 xl:px-8">
        <div className="flex items-center justify-between gap-2 lg:gap-3 xl:gap-4 h-20">

          {/* Brand Logo Lockup — Authentic Udhbhava Marquee Mark & Editorial Wordmark */}
          <div className="flex items-center shrink-0">
            <a
              href="#"
              className="flex items-center gap-2.5 group focus:outline-none whitespace-nowrap"
              aria-label="Udhbhava Event Production Homepage"
            >
              <img
                src="/brand/udhbhava-mark.png"
                alt="Udhbhava Event Production Emblem"
                className="h-9 sm:h-10 w-auto object-contain transition-transform duration-300 group-hover:scale-105 shrink-0"
              />
              <div className="flex flex-col leading-none">
                <span className="text-[19px] sm:text-[22px] font-semibold font-display tracking-[0.1em] uppercase text-[#D94204] dark:text-[#FA5A0F] leading-none">
                  UDHBHAVA
                </span>
                <span className="text-[7.5px] sm:text-[8.5px] font-semibold tracking-[0.24em] uppercase text-[#57483E] dark:text-[#D4C4B4] mt-1 leading-none">
                  Event Production
                </span>
              </div>
            </a>
          </div>

          {/* Desktop Navigation Links — Shown from lg (1024px+) so tablet never crowds */}
          <nav
            className="hidden lg:flex items-center gap-3.5 xl:gap-6 text-[13px] font-medium tracking-wide text-[#57483E] dark:text-[#D4C4B4] shrink-0"
            aria-label="Main Navigation"
          >
            {[
              { id: 'event-types', label: 'Events' },
              { id: 'services', label: 'Services' },
              { id: 'venues', label: 'Venues' },
              { id: 'how-it-works', label: 'Process' },
              { id: 'location-budget', label: 'Planner' },
              { id: 'profile', label: 'Profile' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="relative py-2 whitespace-nowrap hover:text-[#D94204] dark:hover:text-[#FA5A0F] transition-colors focus:outline-none after:content-[''] after:absolute after:left-0 after:bottom-0.5 after:h-[1.5px] after:w-0 hover:after:w-full after:bg-[#D94204] dark:after:bg-[#FA5A0F] after:transition-all after:duration-200"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Desktop Right Action Bar — Clean, Compact, Zero Overlap */}
          <div className="hidden lg:flex items-center gap-1.5 xl:gap-2 shrink-0">
            {/* Search Trigger */}
            <button
              onClick={onOpenSearch}
              className="h-9 px-2.5 xl:px-3 flex items-center gap-1.5 text-sm text-[#57483E] dark:text-[#D4C4B4] bg-[#FFFDF9] dark:bg-[#221914] hover:bg-[#F3EBE0] dark:hover:bg-[#2C211B] rounded-[8px] border border-[#E2D5C5] dark:border-[#3A2C23] transition-colors shrink-0 whitespace-nowrap"
              title="Search events, services, venues (Ctrl+K)"
              aria-label="Search"
            >
              <Search className="w-4 h-4 text-[#877568] shrink-0" />
              <span className="hidden 2xl:inline text-xs text-[#877568]">Search</span>
              <kbd className="hidden 2xl:inline-block px-1.5 py-0.5 text-[10px] font-mono text-[#877568] bg-[#FAF5EE] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] rounded">⌘K</kbd>
            </button>

            {/* Office Directions Quick Link */}
            <a
              href={OFFICE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-[8px] flex items-center justify-center text-[#57483E] dark:text-[#D4C4B4] hover:text-[#D94204] dark:hover:text-[#FA5A0F] hover:bg-[#EDE3D5] dark:hover:bg-[#2C211B] border border-[#E2D5C5] dark:border-[#3A2C23] transition-colors shrink-0"
              title="Find Udhbhava Office on Google Maps"
              aria-label="Find Udhbhava Office on Google Maps"
            >
              <MapPin className="w-4 h-4 text-[#D94204] dark:text-[#FA5A0F]" />
            </a>

            {/* Dark / Light Toggle */}
            <button
              onClick={toggleDarkMode}
              className="w-9 h-9 rounded-[8px] flex items-center justify-center text-[#57483E] dark:text-[#D4C4B4] hover:bg-[#EDE3D5] dark:hover:bg-[#2C211B] border border-[#E2D5C5] dark:border-[#3A2C23] transition-colors shrink-0"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#E4B35A]" /> : <Moon className="w-4 h-4 text-[#B53402]" />}
            </button>

            {/* Manage My Events */}
            <button
              onClick={onOpenManageEvents}
              className="relative w-9 2xl:w-auto h-9 2xl:px-2.5 rounded-[8px] text-[#57483E] dark:text-[#D4C4B4] hover:bg-[#EDE3D5] dark:hover:bg-[#2C211B] border border-[#E2D5C5] dark:border-[#3A2C23] transition-colors flex items-center justify-center gap-1.5 text-xs font-semibold shrink-0 whitespace-nowrap"
              title="Manage My Planned Events"
              aria-label="Manage My Planned Events"
            >
              <CalendarCheck className="w-4 h-4 text-[#D94204] dark:text-[#FA5A0F] shrink-0" />
              <span className="hidden 2xl:inline">My Events</span>
              {activeRequestsCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#D94204] text-white text-[9.5px] flex items-center justify-center font-bold ring-2 ring-[#FAF5EE] dark:ring-[#110C09]">
                  {activeRequestsCount}
                </span>
              )}
            </button>

            {/* Partner With Us (Vendor CTA on wide screens; also available in drawer & profile) */}
            <button
              onClick={onOpenVendorOnboarding}
              className="hidden 2xl:flex items-center gap-1.5 text-xs font-semibold px-2.5 py-2 text-[#57483E] dark:text-[#D4C4B4] hover:text-[#D94204] dark:hover:text-[#FA5A0F] transition-colors shrink-0 whitespace-nowrap"
            >
              <BriefcaseBusiness className="w-3.5 h-3.5 shrink-0" />
              <span>Partner</span>
            </button>

            {/* User Auth State / Dropdown */}
            {currentUser ? (
              <div className="relative shrink-0">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="h-9 flex items-center gap-2 px-2.5 rounded-[8px] bg-[#FFFDF9] dark:bg-[#221914] hover:bg-[#F3EBE0] dark:hover:bg-[#2C211B] border border-[#E2D5C5] dark:border-[#3A2C23] transition-colors text-left whitespace-nowrap"
                >
                  <div className="w-6 h-6 rounded-full bg-[#D94204] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {currentUser.name ? currentUser.name[0].toUpperCase() : 'H'}
                  </div>
                  <span className="hidden xl:inline text-xs font-semibold text-[#1C1410] dark:text-[#FBF5EC] max-w-[76px] truncate">
                    {currentUser.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#877568] shrink-0" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-[12px] bg-[#FFFDF9] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] shadow-2xl py-2 z-50 animate-fade-in">
                    <div className="px-4 py-3 border-b border-[#E2D5C5] dark:border-[#3A2C23] bg-[#F3EBE0]/60 dark:bg-[#221914]/60">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#D94204]" />
                        <span>{currentUser.name}</span>
                      </div>
                      <div className="text-[11px] text-[#877568] truncate mt-0.5">{currentUser.email}</div>
                      <div className="text-[10px] font-mono text-[#D94204] dark:text-[#FA5A0F] mt-0.5">{currentUser.phone}</div>
                    </div>
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        scrollToSection('profile');
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-[#1C1410] dark:text-[#FBF5EC] hover:bg-[#F3EBE0] dark:hover:bg-[#221914] flex items-center gap-2"
                    >
                      <User className="w-4 h-4 text-[#D94204]" />
                      <span>View Profile Studio</span>
                    </button>
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        onOpenManageEvents();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-[#1C1410] dark:text-[#FBF5EC] hover:bg-[#F3EBE0] dark:hover:bg-[#221914] flex items-center justify-between"
                    >
                      <span className="flex items-center gap-2">
                        <CalendarCheck className="w-4 h-4 text-[#D94204]" />
                        <span>My Planned Events</span>
                      </span>
                      {activeRequestsCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-[#D94204]/15 text-[#D94204] dark:text-[#FA5A0F] text-[10px] font-bold">
                          {activeRequestsCount}
                        </span>
                      )}
                    </button>
                    <div className="border-t border-[#E2D5C5] dark:border-[#3A2C23] my-1" />
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        onLogout();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-[#C9362B] hover:bg-[#C9362B]/10 flex items-center gap-2 font-medium"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="h-9 px-3 text-xs font-semibold text-[#1C1410] dark:text-[#FBF5EC] hover:text-[#D94204] dark:hover:text-[#FA5A0F] transition-colors shrink-0 whitespace-nowrap"
              >
                Sign In
              </button>
            )}

            {/* Primary CTA */}
            <button
              onClick={() => onOpenPlanning()}
              className="h-9 px-3.5 xl:px-4 rounded-[8px] bg-[#D94204] hover:bg-[#B53402] text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-sm hover:shadow-md hover:shadow-[#D94204]/20 flex items-center gap-1.5 active:scale-95 shrink-0 whitespace-nowrap"
            >
              <span>Plan Event</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>

          {/* Mobile & Tablet Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 lg:hidden shrink-0">
            <a
              href={OFFICE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 sm:p-2.5 rounded-[8px] text-[#D94204] dark:text-[#FA5A0F] hover:bg-[#EDE3D5] dark:hover:bg-[#2C211B] border border-[#E2D5C5] dark:border-[#3A2C23]"
              aria-label="Office Location on Google Maps"
              title="Office Location on Google Maps"
            >
              <MapPin className="w-4 h-4" />
            </a>
            <button
              onClick={onOpenSearch}
              className="p-2 sm:p-2.5 rounded-[8px] text-[#57483E] dark:text-[#D4C4B4] hover:bg-[#EDE3D5] dark:hover:bg-[#2C211B] border border-[#E2D5C5] dark:border-[#3A2C23]"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              onClick={toggleDarkMode}
              className="p-2 sm:p-2.5 rounded-[8px] text-[#57483E] dark:text-[#D4C4B4] hover:bg-[#EDE3D5] dark:hover:bg-[#2C211B] border border-[#E2D5C5] dark:border-[#3A2C23]"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#E4B35A]" /> : <Moon className="w-4 h-4 text-[#B53402]" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 sm:p-2.5 rounded-[8px] text-[#1C1410] dark:text-[#FBF5EC] hover:bg-[#EDE3D5] dark:hover:bg-[#2C211B] border border-[#E2D5C5] dark:border-[#3A2C23]"
              aria-label="Open mobile menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#FFFDF9] dark:bg-[#18110D] border-b border-[#E2D5C5] dark:border-[#3A2C23] px-4 pt-3 pb-6 space-y-3 shadow-xl">
          {currentUser && (
            <div className="p-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#D94204] text-white font-bold text-xs flex items-center justify-center">
                  {currentUser.name ? currentUser.name[0].toUpperCase() : 'H'}
                </div>
                <div>
                  <div className="text-xs font-bold text-[#1C1410] dark:text-[#FBF5EC]">{currentUser.name}</div>
                  <div className="text-[10px] text-[#877568]">{currentUser.email}</div>
                </div>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="text-[11px] text-[#C9362B] font-semibold hover:underline"
              >
                Sign Out
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pb-2">
            {[
              { id: 'event-types', label: 'Events' },
              { id: 'services', label: 'Services' },
              { id: 'venues', label: 'Venues' },
              { id: 'how-it-works', label: 'Process' },
              { id: 'location-budget', label: 'Planner' },
              { id: 'profile', label: 'Profile' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="w-full text-left px-3 py-2.5 text-sm font-semibold rounded-[8px] bg-[#F3EBE0] dark:bg-[#221914] text-[#1C1410] dark:text-[#FBF5EC]"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-[#E2D5C5] dark:border-[#3A2C23] space-y-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenManageEvents();
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-[8px] text-sm font-medium text-[#1C1410] dark:text-[#FBF5EC] hover:bg-[#F3EBE0] dark:hover:bg-[#221914]"
            >
              <span className="flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-[#D94204]" />
                My Planned Events
              </span>
              {activeRequestsCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#D94204] text-white text-xs font-bold">
                  {activeRequestsCount}
                </span>
              )}
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenVendorOnboarding();
              }}
              className="w-full flex items-center gap-2 px-3 py-2.5 rounded-[8px] text-sm font-medium text-[#1C1410] dark:text-[#FBF5EC] hover:bg-[#F3EBE0] dark:hover:bg-[#221914]"
            >
              <BriefcaseBusiness className="w-4 h-4 text-[#C78A2B]" />
              Partner With Us (Vendors)
            </button>

            <a
              href={OFFICE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-[8px] text-sm font-medium text-[#1C1410] dark:text-[#FBF5EC] hover:bg-[#F3EBE0] dark:hover:bg-[#221914]"
            >
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#D94204] dark:text-[#FA5A0F]" />
                Visit Our Office (Google Maps)
              </span>
              <ArrowUpRight className="w-4 h-4 text-[#877568]" />
            </a>

            {!currentUser && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth();
                }}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-[8px] text-sm font-medium text-[#1C1410] dark:text-[#FBF5EC] hover:bg-[#F3EBE0] dark:hover:bg-[#221914]"
              >
                <User className="w-4 h-4 text-[#57483E]" />
                Log In / Sign Up
              </button>
            )}

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenPlanning();
              }}
              className="w-full py-3 rounded-[8px] bg-[#D94204] hover:bg-[#B53402] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm"
            >
              <span>Plan an Event</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
