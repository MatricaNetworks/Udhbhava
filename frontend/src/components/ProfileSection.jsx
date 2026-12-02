import React from 'react';
import { 
  User, 
  Building2, 
  Mail, 
  Phone, 
  ShieldCheck, 
  LogOut, 
  Sparkles, 
  CheckCircle2, 
  CalendarCheck, 
  ArrowRight,
  MessageSquare,
  PhoneCall,
  Lock,
  Layers,
  Award,
  ArrowUpRight
} from 'lucide-react';
import { OFFICE_CONTACT, buildQuoteWhatsAppUrl } from '../utils/contact';

export default function ProfileSection({ 
  currentUser, 
  onLogout, 
  onOpenAuth, 
  onOpenManageEvents,
  requestsCount = 0 
}) {
  return (
    <section id="profile" className="py-16 md:py-24 bg-[#F3EBE0] dark:bg-[#18110D] border-b border-[#E2D5C5] dark:border-[#3A2C23] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="max-w-3xl mb-12">
          <div className="flex items-center gap-3 text-[11px] font-bold tracking-[0.22em] uppercase text-[#D94204] dark:text-[#FA5A0F] mb-3">
            <span className="w-8 h-[1.5px] bg-[#D94204] dark:bg-[#FA5A0F]" />
            <span>Profile &amp; Account Center</span>
          </div>
          <h2 className="section-headline text-[#1C1410] dark:text-[#FBF5EC]">
            {currentUser ? (
              currentUser.role === 'vendor' ? (
                <>Vendor Partner <span className="italic text-[#D94204] dark:text-[#FA5A0F]">Dashboard</span></>
              ) : (
                <>Host Profile &amp; <span className="italic text-[#D94204] dark:text-[#FA5A0F]">Concierge</span></>
              )
            ) : (
              <>Host &amp; Vendor <span className="italic text-[#D94204] dark:text-[#FA5A0F]">Access Studio</span></>
            )}
          </h2>
          <p className="text-base text-[#57483E] dark:text-[#D4C4B4] mt-2">
            {currentUser 
              ? "View your verified credentials, event allocations, and dedicated concierge liaison directly on the homepage."
              : "Access your personalized event plans or register as an event service partner with 3 free events."}
          </p>
        </div>

        {/* LOGGED IN VIEW */}
        {currentUser ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Card: Core Profile Details */}
            <div className="lg:col-span-7 bg-white dark:bg-[#221914] rounded-[20px] p-6 sm:p-8 border border-[#E2D5C5] dark:border-[#3A2C23] shadow-sm space-y-6">
              
              {/* Profile Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2D5C5] dark:border-[#3A2C23]">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-[16px] bg-gradient-to-br from-[#D94204] to-[#B53402] text-white font-bold text-2xl flex items-center justify-center shadow-md shadow-[#D94204]/20">
                    {currentUser.role === 'vendor' ? (
                      <Building2 className="w-8 h-8" />
                    ) : (
                      currentUser.name ? currentUser.name[0].toUpperCase() : 'H'
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold font-display text-[#1C1410] dark:text-[#FBF5EC]">
                        {currentUser.company_name || currentUser.name}
                      </h3>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#22C55E]/15 text-[#22C55E] flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" />
                        Verified
                      </span>
                    </div>
                    <span className="text-xs text-[#877568] dark:text-[#9E8B7C] block mt-0.5">
                      {currentUser.role === 'vendor' ? `Partner Category: ${currentUser.category || 'Event Services'}` : 'Udhbhava Signature Host'}
                    </span>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#877568] block">Account ID</span>
                  <span className="text-sm font-mono font-bold text-[#D94204] dark:text-[#FA5A0F]">
                    #{currentUser.role === 'vendor' ? `VEN-${currentUser.id || 101}` : `HOST-${currentUser.id || 88}`}
                  </span>
                </div>
              </div>

              {/* Contact Information Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-[12px] bg-[#F3EBE0] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23]">
                  <span className="text-[#877568] block text-[10px] uppercase font-bold mb-1">Registered Email</span>
                  <span className="font-semibold text-[#1C1410] dark:text-[#FBF5EC] flex items-center gap-1.5 break-all">
                    <Mail className="w-3.5 h-3.5 text-[#D94204] shrink-0" />
                    {currentUser.email}
                  </span>
                </div>

                <div className="p-3.5 rounded-[12px] bg-[#F3EBE0] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23]">
                  <span className="text-[#877568] block text-[10px] uppercase font-bold mb-1">Phone Number</span>
                  <span className="font-semibold text-[#1C1410] dark:text-[#FBF5EC] flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#D94204] shrink-0" />
                    {currentUser.phone}
                  </span>
                </div>
              </div>

              {/* VENDOR SPECIFIC QUOTA & FEATURES */}
              {currentUser.role === 'vendor' ? (
                <div className="space-y-4 pt-2">
                  <div className="p-4 rounded-[14px] bg-[#D94204]/10 dark:bg-[#D94204]/15 border border-[#D94204]/20 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                      <span className="flex items-center gap-1.5 text-[#D94204] dark:text-[#FA5A0F]">
                        <Award className="w-4 h-4" />
                        Free Tier Active
                      </span>
                      <span className="text-[#22C55E]">3 of 3 Free Events Remaining</span>
                    </div>

                    <div className="w-full bg-[#E2D5C5] dark:bg-[#3A2C23] h-2 rounded-full overflow-hidden">
                      <div className="bg-[#22C55E] h-2 rounded-full w-full" />
                    </div>

                    <p className="text-[11px] text-[#57483E] dark:text-[#D4C4B4] leading-relaxed pt-1">
                      As part of your <strong>Free Tier</strong>, you receive your first <strong>3 event inquiries completely free</strong> with zero upfront fees and zero payment gateway requirements. For additional events beyond 3, your dedicated vendor director will unlock custom volume upon request.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                      <span>Zero Listing Fee</span>
                    </div>
                    <div className="p-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                      <span>Direct Host Leads</span>
                    </div>
                  </div>
                </div>
              ) : (
                /* USER SPECIFIC CONCIERGE & EVENT STATS */
                <div className="space-y-4 pt-2">
                  <div className="p-4 rounded-[14px] bg-[#F3EBE0] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#877568] block">Planned Events</span>
                      <span className="text-xl font-bold font-display text-[#1C1410] dark:text-[#FBF5EC]">
                        {requestsCount} Event Inquiries
                      </span>
                    </div>
                    <button
                      onClick={onOpenManageEvents}
                      className="px-4 py-2 rounded-[8px] bg-[#D94204] hover:bg-[#B53402] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <CalendarCheck className="w-3.5 h-3.5" />
                      <span>View My Events</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Log Out Button Right Inside Profile Section */}
              <div className="pt-4 border-t border-[#E2D5C5] dark:border-[#3A2C23] flex items-center justify-between">
                <span className="text-xs text-[#877568]">
                  Session active on this device
                </span>
                <button
                  type="button"
                  onClick={onLogout}
                  className="px-4 py-2 rounded-[10px] bg-[#C9362B]/10 hover:bg-[#C9362B]/20 text-[#C9362B] text-xs font-semibold flex items-center gap-2 transition-colors border border-[#C9362B]/20"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out of Profile</span>
                </button>
              </div>

            </div>

            {/* Right Card: Dedicated Concierge & Support Hub */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white dark:bg-[#221914] rounded-[20px] p-6 border border-[#E2D5C5] dark:border-[#3A2C23] shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#C78A2B]/15 text-[#C78A2B] flex items-center justify-center">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#C78A2B] block">
                      Dedicated Event Director
                    </span>
                    <h4 className="text-sm font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                      Rajeshwari Iyer
                    </h4>
                  </div>
                </div>

                <p className="text-xs text-[#57483E] dark:text-[#D4C4B4] leading-relaxed">
                  Your dedicated Udhbhava production team is available for personalized venue recommendations, stage concepts, menu tastings, and vendor coordination across all districts of Karnataka.
                </p>

                <div className="pt-2 flex items-center gap-3">
                  <a
                    href={buildQuoteWhatsAppUrl({
                      subject: 'Direct Event Quote Request',
                      contactName: currentUser.name,
                      contactPhone: currentUser.phone,
                      contactEmail: currentUser.email
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                  >
                    <span>Request Quote</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <a
                    href={OFFICE_CONTACT.phones[0].tel}
                    className="flex-1 py-2.5 rounded-[10px] border border-[#E2D5C5] dark:border-[#3A2C23] text-[#1C1410] dark:text-[#FBF5EC] hover:bg-[#F3EBE0] dark:hover:bg-[#18110D] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <PhoneCall className="w-4 h-4 text-[#D94204]" />
                    <span>+91 82775 30621</span>
                  </a>
                </div>
              </div>

              {/* Karnataka-Wide Coverage Card */}
              <div className="p-4 rounded-[16px] bg-white dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs space-y-1">
                <span className="font-bold text-[#1C1410] dark:text-[#FBF5EC] block">
                  Karnataka-Wide Event Network
                </span>
                <p className="text-[11px] text-[#877568]">
                  Serving all 31 districts across Karnataka — from Bengaluru convention arenas and Mysuru royal palaces to Coorg coffee estates and coastal Mangaluru resorts.
                </p>
              </div>
            </div>

          </div>
        ) : (
          /* NOT LOGGED IN VIEW: Side-by-side Host vs Vendor Options */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Host Login Box */}
            <div className="bg-white dark:bg-[#221914] rounded-[20px] p-6 sm:p-8 border border-[#E2D5C5] dark:border-[#3A2C23] shadow-sm flex flex-col justify-between space-y-6 hover:border-[#D94204]/40 transition-all">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-[12px] bg-[#D94204]/10 text-[#D94204] dark:text-[#FA5A0F] flex items-center justify-center">
                  <User className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold font-display text-[#1C1410] dark:text-[#FBF5EC]">
                  Event Host Sign In
                </h3>
                <p className="text-xs text-[#57483E] dark:text-[#D4C4B4] leading-relaxed">
                  Log in with your phone number and email to access your planned events, compare curated venue quotes, and connect with your dedicated event director. Passwordless login via email OTP.
                </p>
              </div>

              <button
                onClick={() => onOpenAuth('user')}
                className="w-full h-11 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] text-white text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <span>Sign In as Event Host</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Vendor Partner Box (Free Tier: 3 Events) */}
            <div className="bg-white dark:bg-[#221914] rounded-[20px] p-6 sm:p-8 border border-[#E2D5C5] dark:border-[#3A2C23] shadow-sm flex flex-col justify-between space-y-6 hover:border-[#D94204]/40 transition-all">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-[12px] bg-[#C78A2B]/15 text-[#C78A2B] flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold font-display text-[#1C1410] dark:text-[#FBF5EC]">
                    Vendor Partner Registration
                  </h3>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#22C55E] text-white">
                    3 Free Events
                  </span>
                </div>
                <p className="text-xs text-[#57483E] dark:text-[#D4C4B4] leading-relaxed">
                  Join Udhbhava’s curated event production network. Onboarding is complimentary — submit your partner profile with no upfront payment required.
                </p>
              </div>

              <button
                onClick={() => onOpenAuth('vendor')}
                className="w-full h-11 rounded-[10px] bg-[#1C1410] dark:bg-white text-white dark:text-[#1C1410] hover:bg-black text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <span>Vendor Sign Up (First 3 Free)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        )}

      </div>
    </section>
  );
}