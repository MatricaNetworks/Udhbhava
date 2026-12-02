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
  Award
} from 'lucide-react';

export default function ProfileSection({ 
  currentUser, 
  onLogout, 
  onOpenAuth, 
  onOpenManageEvents,
  requestsCount = 0 
}) {
  return (
    <section id="profile" className="py-16 md:py-24 bg-[#FAFAF8] dark:bg-[#141118] border-b border-[#E4E2DE] dark:border-[#302936] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7C3AED]/10 text-[#7C3AED] dark:text-[#8B5CF6] border border-[#7C3AED]/20 text-xs font-bold tracking-wider uppercase mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Profile & Account Center</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold font-display text-[#17151A] dark:text-[#FAF8FC]">
            {currentUser ? (
              currentUser.role === 'vendor' ? (
                <>Vendor Partner <span className="text-[#7C3AED] dark:text-[#8B5CF6]">Dashboard</span></>
              ) : (
                <>Host Profile & <span className="text-[#7C3AED] dark:text-[#8B5CF6]">Concierge</span></>
              )
            ) : (
              <>Host & Vendor <span className="text-[#7C3AED] dark:text-[#8B5CF6]">Access Studio</span></>
            )}
          </h2>
          <p className="text-base text-[#57545C] dark:text-[#C8C2CE] mt-2">
            {currentUser 
              ? "View your verified credentials, event allocations, and dedicated concierge liaison directly on the homepage."
              : "Access your personalized event plans or register as an event service partner with 3 free events."}
          </p>
        </div>

        {/* LOGGED IN VIEW */}
        {currentUser ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Card: Core Profile Details */}
            <div className="lg:col-span-7 bg-white dark:bg-[#1A1620] rounded-[20px] p-6 sm:p-8 border border-[#E4E2DE] dark:border-[#302936] shadow-sm space-y-6">
              
              {/* Profile Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E4E2DE] dark:border-[#302936]">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-[16px] bg-gradient-to-br from-[#7C3AED] to-[#6D28D9] text-white font-bold text-2xl flex items-center justify-center shadow-md shadow-[#7C3AED]/20">
                    {currentUser.role === 'vendor' ? (
                      <Building2 className="w-8 h-8" />
                    ) : (
                      currentUser.name ? currentUser.name[0].toUpperCase() : 'H'
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold font-display text-[#17151A] dark:text-[#FAF8FC]">
                        {currentUser.company_name || currentUser.name}
                      </h3>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#22C55E]/15 text-[#22C55E] flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" />
                        Verified
                      </span>
                    </div>
                    <span className="text-xs text-[#85818A] dark:text-[#96909C] block mt-0.5">
                      {currentUser.role === 'vendor' ? `Partner Category: ${currentUser.category || 'Event Services'}` : 'Udhbhava Signature Host'}
                    </span>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#85818A] block">Account ID</span>
                  <span className="text-sm font-mono font-bold text-[#7C3AED] dark:text-[#8B5CF6]">
                    #{currentUser.role === 'vendor' ? `VEN-${currentUser.id || 101}` : `HOST-${currentUser.id || 88}`}
                  </span>
                </div>
              </div>

              {/* Contact Information Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-[12px] bg-[#FAFAF8] dark:bg-[#141118] border border-[#E4E2DE] dark:border-[#302936]">
                  <span className="text-[#85818A] block text-[10px] uppercase font-bold mb-1">Registered Email</span>
                  <span className="font-semibold text-[#17151A] dark:text-[#FAF8FC] flex items-center gap-1.5 break-all">
                    <Mail className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                    {currentUser.email}
                  </span>
                </div>

                <div className="p-3.5 rounded-[12px] bg-[#FAFAF8] dark:bg-[#141118] border border-[#E4E2DE] dark:border-[#302936]">
                  <span className="text-[#85818A] block text-[10px] uppercase font-bold mb-1">Phone Number</span>
                  <span className="font-semibold text-[#17151A] dark:text-[#FAF8FC] flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                    {currentUser.phone}
                  </span>
                </div>
              </div>

              {/* VENDOR SPECIFIC QUOTA & FEATURES */}
              {currentUser.role === 'vendor' ? (
                <div className="space-y-4 pt-2">
                  <div className="p-4 rounded-[14px] bg-[#7C3AED]/10 dark:bg-[#7C3AED]/15 border border-[#7C3AED]/20 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-[#17151A] dark:text-[#FAF8FC]">
                      <span className="flex items-center gap-1.5 text-[#7C3AED] dark:text-[#8B5CF6]">
                        <Award className="w-4 h-4" />
                        Free Tier Active
                      </span>
                      <span className="text-[#22C55E]">3 of 3 Free Events Remaining</span>
                    </div>

                    <div className="w-full bg-[#E4E2DE] dark:bg-[#302936] h-2 rounded-full overflow-hidden">
                      <div className="bg-[#22C55E] h-2 rounded-full w-full" />
                    </div>

                    <p className="text-[11px] text-[#57545C] dark:text-[#C8C2CE] leading-relaxed pt-1">
                      As part of your <strong>Free Tier</strong>, you receive your first <strong>3 event inquiries completely free</strong> with zero upfront fees and zero payment gateway requirements. For additional events beyond 3, your dedicated vendor director will unlock custom volume upon request.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-3 rounded-[10px] bg-[#FAFAF8] dark:bg-[#141118] border border-[#E4E2DE] dark:border-[#302936] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                      <span>Zero Listing Fee</span>
                    </div>
                    <div className="p-3 rounded-[10px] bg-[#FAFAF8] dark:bg-[#141118] border border-[#E4E2DE] dark:border-[#302936] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                      <span>Direct Host Leads</span>
                    </div>
                  </div>
                </div>
              ) : (
                /* USER SPECIFIC CONCIERGE & EVENT STATS */
                <div className="space-y-4 pt-2">
                  <div className="p-4 rounded-[14px] bg-[#FAFAF8] dark:bg-[#141118] border border-[#E4E2DE] dark:border-[#302936] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#85818A] block">Planned Events</span>
                      <span className="text-xl font-bold font-display text-[#17151A] dark:text-[#FAF8FC]">
                        {requestsCount} Event Inquiries
                      </span>
                    </div>
                    <button
                      onClick={onOpenManageEvents}
                      className="px-4 py-2 rounded-[8px] bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <CalendarCheck className="w-3.5 h-3.5" />
                      <span>View My Events</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Log Out Button Right Inside Profile Section */}
              <div className="pt-4 border-t border-[#E4E2DE] dark:border-[#302936] flex items-center justify-between">
                <span className="text-xs text-[#85818A]">
                  Session active on this device
                </span>
                <button
                  type="button"
                  onClick={onLogout}
                  className="px-4 py-2 rounded-[10px] bg-[#F05A5B]/10 hover:bg-[#F05A5B]/20 text-[#F05A5B] text-xs font-semibold flex items-center gap-2 transition-colors border border-[#F05A5B]/20"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out of Profile</span>
                </button>
              </div>

            </div>

            {/* Right Card: Dedicated Concierge & Support Hub */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white dark:bg-[#1A1620] rounded-[20px] p-6 border border-[#E4E2DE] dark:border-[#302936] shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#D9A441]/15 text-[#D9A441] flex items-center justify-center">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#D9A441] block">
                      Dedicated Event Director
                    </span>
                    <h4 className="text-sm font-bold text-[#17151A] dark:text-[#FAF8FC]">
                      Rajeshwari Iyer
                    </h4>
                  </div>
                </div>

                <p className="text-xs text-[#57545C] dark:text-[#C8C2CE] leading-relaxed">
                  Your dedicated Udhbhava liaison is available for personalized venue recommendations, menu tastings, artist booking, and vendor contract reviews across all cities in India.
                </p>

                <div className="pt-2 flex items-center gap-3">
                  <a
                    href="https://wa.me/918049201800"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2.5 rounded-[10px] bg-[#22C55E] hover:bg-[#16A34A] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>WhatsApp Concierge</span>
                  </a>
                  <a
                    href="tel:+918049201800"
                    className="flex-1 py-2.5 rounded-[10px] border border-[#E4E2DE] dark:border-[#302936] text-[#17151A] dark:text-[#FAF8FC] hover:bg-[#FAFAF8] dark:hover:bg-[#141118] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <PhoneCall className="w-4 h-4 text-[#7C3AED]" />
                    <span>Call Hotline</span>
                  </a>
                </div>
              </div>

              {/* Pan-India Coverage Pill */}
              <div className="p-4 rounded-[16px] bg-white dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] text-xs space-y-1">
                <span className="font-bold text-[#17151A] dark:text-[#FAF8FC] block">
                  Pan-India Event Network
                </span>
                <p className="text-[11px] text-[#85818A]">
                  Covering all 28 states and Union Territories — from metro luxury banquets to royal Rajasthan forts and Kerala backwaters.
                </p>
              </div>
            </div>

          </div>
        ) : (
          /* NOT LOGGED IN VIEW: Side-by-side Host vs Vendor Options */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Host Login Box */}
            <div className="bg-white dark:bg-[#1A1620] rounded-[20px] p-6 sm:p-8 border border-[#E4E2DE] dark:border-[#302936] shadow-sm flex flex-col justify-between space-y-6 hover:border-[#7C3AED]/40 transition-all">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-[12px] bg-[#7C3AED]/10 text-[#7C3AED] dark:text-[#8B5CF6] flex items-center justify-center">
                  <User className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold font-display text-[#17151A] dark:text-[#FAF8FC]">
                  Event Host Sign In
                </h3>
                <p className="text-xs text-[#57545C] dark:text-[#C8C2CE] leading-relaxed">
                  Log in with your phone number and email to access your planned events, compare curated venue quotes, and connect with your dedicated event director. Passwordless login via email OTP.
                </p>
              </div>

              <button
                onClick={() => onOpenAuth('user')}
                className="w-full h-11 rounded-[10px] bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <span>Sign In as Event Host</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Vendor Partner Box (Free Tier: 3 Events) */}
            <div className="bg-white dark:bg-[#1A1620] rounded-[20px] p-6 sm:p-8 border border-[#E4E2DE] dark:border-[#302936] shadow-sm flex flex-col justify-between space-y-6 hover:border-[#7C3AED]/40 transition-all">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-[12px] bg-[#D9A441]/15 text-[#D9A441] flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold font-display text-[#17151A] dark:text-[#FAF8FC]">
                    Vendor Partner Registration
                  </h3>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#22C55E] text-white">
                    3 Free Events
                  </span>
                </div>
                <p className="text-xs text-[#57545C] dark:text-[#C8C2CE] leading-relaxed">
                  Join India's leading bespoke event platform. You do <strong>not pay first</strong> — get your first <strong>3 event leads completely free</strong> (₹0). No payment gateways required.
                </p>
              </div>

              <button
                onClick={() => onOpenAuth('vendor')}
                className="w-full h-11 rounded-[10px] bg-[#17151A] dark:bg-white text-white dark:text-[#17151A] hover:bg-black text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-2"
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