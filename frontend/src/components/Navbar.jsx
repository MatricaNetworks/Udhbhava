import React, { useState } from 'react';
import { 
  Compass, 
  Search, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  Sparkles, 
  CalendarCheck, 
  User, 
  BriefcaseBusiness,
  ArrowRight,
  ChevronDown,
  LogOut,
  ShieldCheck
} from 'lucide-react';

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
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#FFFFFF]/90 dark:bg-[#0D0B10]/90 border-b border-[#E4E2DE] dark:border-[#302936] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo - Pure luxury brand wordmark */}
          <div className="flex items-center gap-2 sm:gap-3">
            <a 
              href="#" 
              className="flex items-center gap-2 sm:gap-3 group focus:outline-none"
              aria-label="Udhbhava Homepage"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[10px] bg-gradient-to-br from-[#7C3AED] to-[#6D28D9] flex items-center justify-center text-white shadow-md shadow-[#7C3AED]/20 transition-transform group-hover:scale-105 shrink-0">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl sm:text-2xl font-bold font-display tracking-tight text-[#17151A] dark:text-[#FAF8FC]">
                  Udhbhava
                </span>
              </div>
            </a>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-[15px] font-medium text-[#57545C] dark:text-[#C8C2CE]" aria-label="Main Navigation">
            <button 
              onClick={() => scrollToSection('event-types')}
              className="hover:text-[#7C3AED] dark:hover:text-[#8B5CF6] transition-colors py-2 focus:outline-none"
            >
              Events
            </button>
            <button 
              onClick={() => scrollToSection('services')}
              className="hover:text-[#7C3AED] dark:hover:text-[#8B5CF6] transition-colors py-2 focus:outline-none"
            >
              Services
            </button>
            <button 
              onClick={() => scrollToSection('venues')}
              className="hover:text-[#7C3AED] dark:hover:text-[#8B5CF6] transition-colors py-2 focus:outline-none"
            >
              Venues
            </button>
            <button 
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#7C3AED] dark:hover:text-[#8B5CF6] transition-colors py-2 focus:outline-none"
            >
              How It Works
            </button>
            <button 
              onClick={() => scrollToSection('location-budget')}
              className="hover:text-[#7C3AED] dark:hover:text-[#8B5CF6] transition-colors py-2 focus:outline-none"
            >
              Location & Budget
            </button>
            <button 
              onClick={() => scrollToSection('profile')}
              className="hover:text-[#7C3AED] dark:hover:text-[#8B5CF6] transition-colors py-2 focus:outline-none"
            >
              Profile
            </button>
          </nav>

          {/* Right Action Bar */}
          <div className="hidden lg:flex items-center gap-3">
            {/* Search Trigger */}
            <button
              onClick={onOpenSearch}
              className="flex items-center gap-2 px-3 py-2 text-sm text-[#57545C] dark:text-[#C8C2CE] bg-[#FAFAF8] dark:bg-[#1A1620] hover:bg-[#F1F1EF] dark:hover:bg-[#211B28] rounded-[10px] border border-[#E4E2DE] dark:border-[#302936] transition-colors"
              title="Search events, services, venues (Ctrl+K)"
            >
              <Search className="w-4 h-4 text-[#85818A]" />
              <span className="text-xs text-[#85818A] pr-2">Search...</span>
              <kbd className="hidden xl:inline-block px-1.5 py-0.5 text-[10px] font-mono text-[#85818A] bg-white dark:bg-[#141118] border border-[#E4E2DE] dark:border-[#302936] rounded">⌘K</kbd>
            </button>

            {/* Dark / Light Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-[10px] text-[#57545C] dark:text-[#C8C2CE] hover:bg-[#F1F1EF] dark:hover:bg-[#211B28] border border-[#E4E2DE] dark:border-[#302936] transition-colors"
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#E5B85C]" /> : <Moon className="w-4 h-4 text-[#6D28D9]" />}
            </button>

            {/* Manage My Events */}
            <button
              onClick={onOpenManageEvents}
              className="relative p-2.5 rounded-[10px] text-[#57545C] dark:text-[#C8C2CE] hover:bg-[#F1F1EF] dark:hover:bg-[#211B28] border border-[#E4E2DE] dark:border-[#302936] transition-colors flex items-center gap-1.5 text-xs font-semibold"
              title="Manage My Planned Events"
            >
              <CalendarCheck className="w-4 h-4 text-[#7C3AED] dark:text-[#8B5CF6]" />
              <span className="hidden xl:inline">My Events</span>
              {activeRequestsCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-[#7C3AED] text-white text-[10px] flex items-center justify-center font-bold">
                  {activeRequestsCount}
                </span>
              )}
            </button>

            {/* List Your Services (Vendor CTA) */}
            <button
              onClick={onOpenVendorOnboarding}
              className="text-xs font-semibold px-3 py-2 text-[#57545C] dark:text-[#C8C2CE] hover:text-[#7C3AED] dark:hover:text-[#8B5CF6] transition-colors hidden xl:flex items-center gap-1.5"
            >
              <BriefcaseBusiness className="w-3.5 h-3.5" />
              List Your Services
            </button>

            {/* User Auth State / Dropdown */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-[10px] bg-[#FAFAF8] dark:bg-[#1A1620] hover:bg-[#F1F1EF] dark:hover:bg-[#211B28] border border-[#E4E2DE] dark:border-[#302936] transition-colors text-left"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#6D28D9] text-white text-xs font-bold flex items-center justify-center shadow-xs">
                    {currentUser.name ? currentUser.name[0].toUpperCase() : 'H'}
                  </div>
                  <div className="hidden xl:block">
                    <div className="text-xs font-bold text-[#17151A] dark:text-[#FAF8FC] max-w-[90px] truncate leading-tight">
                      {currentUser.name}
                    </div>
                    <div className="text-[9px] text-[#22C55E] flex items-center gap-1 leading-tight font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                      Verified Host
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#85818A]" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-[14px] bg-white dark:bg-[#141118] border border-[#E4E2DE] dark:border-[#302936] shadow-2xl py-2 z-50 animate-fade-in">
                    <div className="px-4 py-3 border-b border-[#E4E2DE] dark:border-[#302936] bg-[#FAFAF8] dark:bg-[#1A1620]/50">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#17151A] dark:text-[#FAF8FC]">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#7C3AED]" />
                        <span>{currentUser.name}</span>
                      </div>
                      <div className="text-[11px] text-[#85818A] truncate mt-0.5">{currentUser.email}</div>
                      <div className="text-[10px] font-mono text-[#7C3AED] dark:text-[#8B5CF6] mt-0.5">{currentUser.phone}</div>
                    </div>
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        scrollToSection('profile');
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-[#17151A] dark:text-[#FAF8FC] hover:bg-[#FAFAF8] dark:hover:bg-[#1A1620] flex items-center gap-2"
                    >
                      <User className="w-4 h-4 text-[#7C3AED]" />
                      <span>View Profile Studio</span>
                    </button>
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        onOpenManageEvents();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-[#17151A] dark:text-[#FAF8FC] hover:bg-[#FAFAF8] dark:hover:bg-[#1A1620] flex items-center justify-between"
                    >
                      <span className="flex items-center gap-2">
                        <CalendarCheck className="w-4 h-4 text-[#7C3AED]" />
                        <span>My Planned Events</span>
                      </span>
                      {activeRequestsCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-[#7C3AED]/15 text-[#7C3AED] dark:text-[#8B5CF6] text-[10px] font-bold">
                          {activeRequestsCount}
                        </span>
                      )}
                    </button>
                    <div className="border-t border-[#E4E2DE] dark:border-[#302936] my-1" />
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        onLogout();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-[#F05A5B] hover:bg-[#F05A5B]/10 flex items-center gap-2 font-medium"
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
                className="px-3.5 py-2 text-sm font-semibold text-[#17151A] dark:text-[#FAF8FC] hover:text-[#7C3AED] dark:hover:text-[#8B5CF6] transition-colors"
              >
                Log In / Sign Up
              </button>
            )}

            {/* Primary CTA - 100% Open to guests */}
            <button
              onClick={() => onOpenPlanning()}
              className="h-10 px-5 rounded-[10px] bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-semibold transition-all shadow-sm hover:shadow-md hover:shadow-[#7C3AED]/20 flex items-center gap-2 active:scale-95"
            >
              <span>Plan an Event</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 lg:hidden">
            <button
              onClick={onOpenSearch}
              className="p-2 sm:p-2.5 rounded-[10px] text-[#57545C] dark:text-[#C8C2CE] hover:bg-[#F1F1EF] dark:hover:bg-[#211B28] border border-[#E4E2DE] dark:border-[#302936]"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              onClick={toggleDarkMode}
              className="p-2 sm:p-2.5 rounded-[10px] text-[#57545C] dark:text-[#C8C2CE] hover:bg-[#F1F1EF] dark:hover:bg-[#211B28] border border-[#E4E2DE] dark:border-[#302936]"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#E5B85C]" /> : <Moon className="w-4 h-4 text-[#6D28D9]" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 sm:p-2.5 rounded-[10px] text-[#17151A] dark:text-[#FAF8FC] hover:bg-[#F1F1EF] dark:hover:bg-[#211B28] border border-[#E4E2DE] dark:border-[#302936]"
              aria-label="Open mobile menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-[#141118] border-b border-[#E4E2DE] dark:border-[#302936] px-4 pt-3 pb-6 space-y-3 shadow-xl">
          {currentUser && (
            <div className="p-3 rounded-[10px] bg-[#FAFAF8] dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#7C3AED] text-white font-bold text-xs flex items-center justify-center">
                  {currentUser.name ? currentUser.name[0].toUpperCase() : 'H'}
                </div>
                <div>
                  <div className="text-xs font-bold text-[#17151A] dark:text-[#FAF8FC]">{currentUser.name}</div>
                  <div className="text-[10px] text-[#85818A]">{currentUser.email}</div>
                </div>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="text-[11px] text-[#F05A5B] font-semibold hover:underline"
              >
                Sign Out
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 pb-2">
            <button
              onClick={() => scrollToSection('event-types')}
              className="w-full text-left px-3 py-2.5 text-sm font-semibold rounded-[8px] bg-[#FAFAF8] dark:bg-[#1A1620] text-[#17151A] dark:text-[#FAF8FC]"
            >
              Events
            </button>
            <button
              onClick={() => scrollToSection('services')}
              className="w-full text-left px-3 py-2.5 text-sm font-semibold rounded-[8px] bg-[#FAFAF8] dark:bg-[#1A1620] text-[#17151A] dark:text-[#FAF8FC]"
            >
              Services
            </button>
            <button
              onClick={() => scrollToSection('venues')}
              className="w-full text-left px-3 py-2.5 text-sm font-semibold rounded-[8px] bg-[#FAFAF8] dark:bg-[#1A1620] text-[#17151A] dark:text-[#FAF8FC]"
            >
              Venues
            </button>
            <button
              onClick={() => scrollToSection('how-it-works')}
              className="w-full text-left px-3 py-2.5 text-sm font-semibold rounded-[8px] bg-[#FAFAF8] dark:bg-[#1A1620] text-[#17151A] dark:text-[#FAF8FC]"
            >
              How It Works
            </button>
          </div>

          <div className="pt-2 border-t border-[#E4E2DE] dark:border-[#302936] space-y-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenManageEvents();
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-[8px] text-sm font-medium text-[#17151A] dark:text-[#FAF8FC] hover:bg-[#FAFAF8] dark:hover:bg-[#1A1620]"
            >
              <span className="flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-[#7C3AED]" />
                My Planned Events
              </span>
              {activeRequestsCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#7C3AED] text-white text-xs font-bold">
                  {activeRequestsCount}
                </span>
              )}
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenVendorOnboarding();
              }}
              className="w-full flex items-center gap-2 px-3 py-2.5 rounded-[8px] text-sm font-medium text-[#17151A] dark:text-[#FAF8FC] hover:bg-[#FAFAF8] dark:hover:bg-[#1A1620]"
            >
              <BriefcaseBusiness className="w-4 h-4 text-[#D9A441]" />
              List Your Services (Vendors)
            </button>
            
            {!currentUser && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth();
                }}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-[8px] text-sm font-medium text-[#17151A] dark:text-[#FAF8FC] hover:bg-[#FAFAF8] dark:hover:bg-[#1A1620]"
              >
                <User className="w-4 h-4 text-[#57545C]" />
                Log In / Sign Up
              </button>
            )}

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenPlanning();
              }}
              className="w-full py-3 rounded-[10px] bg-[#7C3AED] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm"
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
