import React, { useState } from 'react';
import { 
  X, 
  CalendarCheck, 
  Clock, 
  MapPin, 
  Users, 
  CheckCircle2, 
  Sparkles, 
  ArrowRight,
  PhoneCall,
  FileText,
  ShieldCheck,
  CreditCard,
  Lock,
  MessageSquare,
  Check,
  User,
  Building2
} from 'lucide-react';

export default function ManageEventsDrawer({ 
  isOpen, 
  onClose, 
  requests = [], 
  onPlanNewEvent,
  currentUser = null,
  onOpenAuth = () => {}
}) {
  const [activeTab, setActiveTab] = useState('events'); // 'events' | 'host'

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex justify-end transition-opacity animate-fade-in">
      <div className="w-full max-w-xl bg-white dark:bg-[#141118] h-full shadow-2xl border-l border-[#E4E2DE] dark:border-[#302936] flex flex-col justify-between overflow-y-auto">
        
        {/* Top Header */}
        <div>
          <div className="p-6 border-b border-[#E4E2DE] dark:border-[#302936] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[8px] bg-[#7C3AED]/10 text-[#7C3AED] dark:text-[#8B5CF6] flex items-center justify-center">
                <CalendarCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold font-display text-[#17151A] dark:text-[#FAF8FC]">
                  {currentUser ? `${currentUser.name.split(' ')[0]}'s Host Center` : "My Planned Events"}
                </h3>
                <p className="text-xs text-[#85818A] dark:text-[#96909C]">
                  Track requests, milestone deposits, and dedicated concierge
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-full text-[#85818A] hover:text-[#17151A] dark:hover:text-white hover:bg-[#F1F1EF] dark:hover:bg-[#211B28]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Host Profile Banner if Logged In */}
          {currentUser ? (
            <div className="p-5 bg-[#FAFAF8] dark:bg-[#1A1620] border-b border-[#E4E2DE] dark:border-[#302936] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#6D28D9] text-white font-bold flex items-center justify-center text-sm shadow-xs">
                    {currentUser.name ? currentUser.name[0].toUpperCase() : 'H'}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-sm font-bold text-[#17151A] dark:text-[#FAF8FC]">
                        {currentUser.name}
                      </h4>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#22C55E]/15 text-[#22C55E] font-bold">
                        Verified Host
                      </span>
                    </div>
                    <p className="text-xs text-[#85818A] dark:text-[#96909C]">
                      {currentUser.email} · {currentUser.phone}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-[#85818A] uppercase font-semibold block">Host ID</span>
                  <span className="text-xs font-mono font-bold text-[#7C3AED] dark:text-[#8B5CF6]">
                    #{currentUser.id ? `UDH-${currentUser.id}` : 'UDH-HOST'}
                  </span>
                </div>
              </div>

              {/* Concierge Liaison Card */}
              <div className="p-3 rounded-[10px] bg-white dark:bg-[#141118] border border-[#E4E2DE] dark:border-[#302936] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#D9A441]/15 text-[#D9A441] flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#D9A441] block">
                      Dedicated Concierge Lead
                    </span>
                    <span className="text-xs font-bold text-[#17151A] dark:text-[#FAF8FC]">
                      Rajeshwari Iyer · Senior Event Director
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <a
                    href="https://wa.me/918049201800"
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-[6px] bg-[#22C55E]/10 text-[#22C55E] hover:bg-[#22C55E]/20 transition-colors text-xs font-semibold flex items-center gap-1"
                    title="Chat on WhatsApp"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span className="text-[10px]">Chat</span>
                  </a>
                  <a
                    href="tel:+918049201800"
                    className="p-1.5 rounded-[6px] bg-[#7C3AED]/10 text-[#7C3AED] dark:text-[#8B5CF6] hover:bg-[#7C3AED]/20 transition-colors text-xs font-semibold flex items-center gap-1"
                    title="Direct Call"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span className="text-[10px]">Call</span>
                  </a>
                </div>
              </div>
            </div>
          ) : (
            /* Guest Prompt to Sign In */
            <div className="p-4 bg-[#7C3AED]/5 border-b border-[#E4E2DE] dark:border-[#302936] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-[#7C3AED]" />
                <span className="text-xs text-[#57545C] dark:text-[#C8C2CE]">
                  Planning as Guest. Sign in with OTP to save progress.
                </span>
              </div>
              <button
                onClick={onOpenAuth}
                className="text-xs font-bold text-[#7C3AED] dark:text-[#8B5CF6] hover:underline"
              >
                Sign In
              </button>
            </div>
          )}

          {/* List of Planned Events */}
          <div className="p-6 space-y-4">
            {requests.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#FAFAF8] dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] flex items-center justify-center mx-auto text-[#85818A]">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="text-base font-bold text-[#17151A] dark:text-[#FAF8FC]">
                  No events planned yet
                </div>
                <p className="text-xs text-[#57545C] dark:text-[#C8C2CE] max-w-xs mx-auto">
                  Start by choosing an event type, and your customized plan & vendor matches will appear here.
                </p>
                <button
                  onClick={() => {
                    onClose();
                    onPlanNewEvent();
                  }}
                  className="px-5 py-2.5 rounded-[10px] bg-[#7C3AED] text-white text-xs font-semibold"
                >
                  Plan an Event Now
                </button>
              </div>
            ) : (
              requests.map((item) => {
                const isDepositConfirmed = item.status === 'Deposit Confirmed' || item.status === 'Date Reserved';

                return (
                  <div
                    key={item.id || item.reference_no}
                    className="p-5 rounded-[16px] bg-[#FAFAF8] dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] space-y-3.5 hover:border-[#7C3AED]/40 transition-colors"
                  >
                    {/* Top Row: Ref & Status */}
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-white dark:bg-[#141118] text-[#7C3AED] dark:text-[#8B5CF6] border border-[#E4E2DE] dark:border-[#302936]">
                        {item.reference_no}
                      </span>
                      <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                        isDepositConfirmed
                          ? 'bg-[#22C55E]/15 text-[#22C55E]' 
                          : item.status === 'Proposals Ready'
                          ? 'bg-[#D9A441]/15 text-[#D9A441]'
                          : 'bg-[#7C3AED]/15 text-[#7C3AED]'
                      }`}>
                        <CheckCircle2 className="w-3 h-3" />
                        {item.status}
                      </span>
                    </div>

                    {/* Event Title & Context */}
                    <div>
                      <h4 className="text-base font-bold font-display text-[#17151A] dark:text-[#FAF8FC] capitalize">
                        {item.event_type} Celebration
                      </h4>
                      <p className="text-xs text-[#85818A] dark:text-[#96909C] flex items-center gap-2 mt-1">
                        <span>{item.location || 'Bengaluru'}</span> · 
                        <span>{item.guest_count} Guests</span> · 
                        <span>{item.event_date || 'Flexible'}</span>
                      </p>
                    </div>

                    {/* Venue Preference */}
                    {item.venue_preference && (
                      <div className="text-xs text-[#57545C] dark:text-[#C8C2CE] bg-white dark:bg-[#141118] p-2.5 rounded-[8px] border border-[#E4E2DE] dark:border-[#302936]">
                        <span className="font-semibold text-[#17151A] dark:text-[#FAF8FC]">Venue Preference: </span>
                        {item.venue_preference}
                      </div>
                    )}

                    {/* Services Selected */}
                    <div className="text-xs">
                      <span className="text-[#85818A] dark:text-[#96909C] block mb-1">Services Included:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {item.services_needed && item.services_needed.map((s, idx) => (
                          <span key={idx} className="text-[11px] px-2 py-0.5 rounded bg-white dark:bg-[#211B28] text-[#17151A] dark:text-[#FAF8FC] border border-[#E4E2DE] dark:border-[#302936] capitalize">
                            {s.replace('-', ' ')}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Milestone Progress & Payment Deposit Action */}
                    <div className="pt-2 border-t border-[#E4E2DE] dark:border-[#302936] space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#17151A] dark:text-[#FAF8FC]">
                          Event Milestones
                        </span>
                        <span className="text-[10px] text-[#22C55E] flex items-center gap-1 font-semibold">
                          <ShieldCheck className="w-3 h-3" />
                          Escrow Protected
                        </span>
                      </div>

                      {/* Milestones Checklist */}
                      <div className="space-y-1.5 text-[11px]">
                        <div className="flex items-center gap-2 text-[#22C55E]">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>1. Event Blueprint & Requirements Defined</span>
                        </div>

                        <div className="p-2.5 rounded-[10px] bg-white dark:bg-[#141118] border border-[#E4E2DE] dark:border-[#302936] space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[#57545C] dark:text-[#C8C2CE] font-medium">
                              2. Venue & Artist Date Lock
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#22C55E]/15 text-[#22C55E] font-semibold">
                              Free Consultation
                            </span>
                          </div>
                          <a
                            href="https://wa.me/918049201800"
                            target="_blank"
                            rel="noreferrer"
                            className="w-full py-2 rounded-[8px] bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold shadow-xs transition-all flex items-center justify-center gap-1.5"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Confirm Date Hold with Concierge</span>
                          </a>
                        </div>

                        <div className="flex items-center gap-2 text-[#85818A]">
                          <span className="w-3.5 h-3.5 rounded-full border border-dashed border-[#85818A] flex items-center justify-center text-[9px]">3</span>
                          <span>3. Curated Venue Shortlist & In-Person Walkthrough</span>
                        </div>

                        <div className="flex items-center gap-2 text-[#85818A]">
                          <span className="w-3.5 h-3.5 rounded-full border border-dashed border-[#85818A] flex items-center justify-center text-[9px]">4</span>
                          <span>4. Menu Tasting & 3D Stage Decor Blueprint</span>
                        </div>
                      </div>
                    </div>

                    {/* Footer Contact Info */}
                    <div className="pt-2 border-t border-[#E4E2DE] dark:border-[#302936] flex items-center justify-between text-xs">
                      <span className="text-[#85818A] dark:text-[#96909C]">
                        Host Contact: {item.contact_name} ({item.contact_phone})
                      </span>
                      <span className="font-bold text-[#7C3AED] dark:text-[#8B5CF6]">
                        {item.budget_range}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-[#E4E2DE] dark:border-[#302936] bg-[#FAFAF8] dark:bg-[#1A1620] space-y-3">
          <button
            onClick={() => {
              onClose();
              onPlanNewEvent();
            }}
            className="w-full py-3 rounded-[10px] bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <span>Plan Another Event</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          
          <div className="text-center text-[11px] text-[#85818A] dark:text-[#96909C]">
            Senior Concierge Hotline: +91 80 4920 1800 · concierge@udhbhava.com
          </div>
        </div>

      </div>
    </div>
  );
}