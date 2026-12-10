import React from 'react';
import {
  X,
  CalendarCheck,
  MapPin,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  FileText,
  ShieldCheck,
  MessageSquare,
  User,
  Download,
  Clock,
  Users,
} from 'lucide-react';
import { formatINR, getStoredToken, STAGE_LABELS } from '../utils/api';

export default function ManageEventsDrawer({
  isOpen,
  onClose,
  requests = [],
  onPlanNewEvent,
  onOpenWorkspace = () => {},
  currentUser = null,
  onOpenAuth = () => {},
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex justify-end transition-opacity animate-fade-in">
      <div className="w-full max-w-xl bg-white dark:bg-[#18110D] h-full shadow-2xl border-l border-[#E2D5C5] dark:border-[#3A2C23] flex flex-col justify-between overflow-y-auto">
        <div>
          {/* Top Header */}
          <div className="p-6 border-b border-[#E2D5C5] dark:border-[#3A2C23] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[8px] bg-[#D94204]/10 text-[#D94204] dark:text-[#FA5A0F] flex items-center justify-center">
                <CalendarCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold font-display text-[#1C1410] dark:text-[#FBF5EC]">
                  {currentUser ? `${currentUser.name.split(' ')[0]}'s Event Studio` : 'My Planned Events'}
                </h3>
                <p className="text-xs text-[#877568] dark:text-[#9E8B7C]">
                  Live negotiations, add-ons, OTP verification &amp; final invoices
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-full text-[#877568] hover:text-[#1C1410] dark:hover:text-white hover:bg-[#EAE0D2] dark:hover:bg-[#2C211B]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Host Profile Banner */}
          {currentUser ? (
            <div className="p-5 bg-[#F3EBE0] dark:bg-[#221914] border-b border-[#E2D5C5] dark:border-[#3A2C23] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#D94204] to-[#B53402] text-white font-bold flex items-center justify-center text-sm">
                    {currentUser.name ? currentUser.name[0].toUpperCase() : 'H'}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-sm font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                        {currentUser.name}
                      </h4>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#22C55E]/15 text-[#22C55E] font-bold">
                        Verified Host
                      </span>
                    </div>
                    <p className="text-xs text-[#877568] dark:text-[#9E8B7C]">
                      {currentUser.email} · {currentUser.phone}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-[#877568] uppercase font-semibold block">Host ID</span>
                  <span className="text-xs font-mono font-bold text-[#D94204] dark:text-[#FA5A0F]">
                    #{currentUser.id ? `UDH-${currentUser.id}` : 'UDH-HOST'}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-[10px] bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#C78A2B]/15 text-[#C78A2B] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="text-xs">
                  <span className="text-[10px] uppercase font-bold text-[#C78A2B] block">
                    In-Platform Production Concierge
                  </span>
                  <span className="text-[#57483E] dark:text-[#D4C4B4]">
                    Open any event below to chat live, start inbuilt audio/video calls, record audio notes, request a callback, or confirm your invoice.
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-[#D94204]/5 border-b border-[#E2D5C5] dark:border-[#3A2C23] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-[#D94204]" />
                <span className="text-xs text-[#57483E] dark:text-[#D4C4B4]">
                  Sign in to view and negotiate your event quotations.
                </span>
              </div>
              <button
                onClick={onOpenAuth}
                className="text-xs font-bold text-[#D94204] dark:text-[#FA5A0F] hover:underline"
              >
                Sign In
              </button>
            </div>
          )}

          {/* List of Planned Events */}
          <div className="p-6 space-y-4">
            {requests.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] flex items-center justify-center mx-auto text-[#877568]">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="text-base font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                  No event leads yet
                </div>
                <p className="text-xs text-[#57483E] dark:text-[#D4C4B4] max-w-xs mx-auto">
                  Pin your event venue on OpenStreetMap and submit your brief to start live quotation negotiation.
                </p>
                <button
                  onClick={() => {
                    onClose();
                    onPlanNewEvent();
                  }}
                  className="px-5 py-2.5 rounded-[10px] bg-[#D94204] text-white text-xs font-semibold"
                >
                  Plan an Event Now
                </button>
              </div>
            ) : (
              requests.map((item) => {
                const isInvoiced = item.lifecycle_stage === 'INVOICE_GENERATED';
                return (
                  <div
                    key={item.id || item.reference_no}
                    className="p-5 rounded-[16px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] space-y-3.5 hover:border-[#D94204]/40 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-white dark:bg-[#18110D] text-[#D94204] dark:text-[#FA5A0F] border border-[#E2D5C5] dark:border-[#3A2C23]">
                        {item.reference_no}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                          isInvoiced
                            ? 'bg-[#22C55E]/15 text-[#22C55E]'
                            : 'bg-[#C78A2B]/15 text-[#C78A2B]'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {STAGE_LABELS[item.lifecycle_stage] || item.status}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-bold font-display text-[#1C1410] dark:text-[#FBF5EC] capitalize">
                        {item.event_type.replace('-', ' ')} · {item.place_name || item.location}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#877568] dark:text-[#9E8B7C] mt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {item.event_date || 'N/A'} {item.event_time ? `at ${item.event_time}` : ''}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {item.guest_count} Guests
                        </span>
                      </div>
                      {item.map_address && (
                        <p className="text-[11px] text-[#57483E] dark:text-[#D4C4B4] mt-1 flex items-start gap-1">
                          <MapPin className="w-3 h-3 text-[#D94204] shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{item.map_address}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {item.services_needed &&
                        item.services_needed.map((s, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] px-2 py-0.5 rounded bg-white dark:bg-[#2C211B] text-[#1C1410] dark:text-[#FBF5EC] border border-[#E2D5C5] dark:border-[#3A2C23] capitalize"
                          >
                            {s.replace('-', ' ')}
                          </span>
                        ))}
                    </div>

                    {/* Quote Summary & Actions */}
                    <div className="pt-2 border-t border-[#E2D5C5] dark:border-[#3A2C23] space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#877568]">
                          Negotiations: <strong className="text-[#1C1410] dark:text-[#FBF5EC]">{item.negotiation_rounds || 0}</strong>
                        </span>
                        <span className="font-bold text-[#D94204] dark:text-[#FA5A0F]">
                          {item.latest_quote
                            ? `Quote: ${formatINR(item.latest_quote.grand_total)}`
                            : item.estimated_total > 0
                            ? `Quote: ${formatINR(item.estimated_total)}`
                            : 'Awaiting Quote'}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenWorkspace(item.id);
                          }}
                          className="flex-1 py-2.5 px-3 rounded-[9px] bg-[#D94204] hover:bg-[#B53402] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>
                            {isInvoiced ? 'Open Workspace & Invoice' : 'Open Live Quote & Chat'}
                          </span>
                        </button>

                        {item.invoice_number && (
                          <a
                            href={`/api/invoices/${encodeURIComponent(
                              item.invoice_number
                            )}/pdf?token=${encodeURIComponent(getStoredToken())}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-2.5 px-3 rounded-[9px] bg-[#22C55E] text-white text-xs font-semibold flex items-center justify-center gap-1"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Invoice PDF</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-[#E2D5C5] dark:border-[#3A2C23] bg-[#F3EBE0] dark:bg-[#221914] space-y-3">
          <button
            onClick={() => {
              onClose();
              onPlanNewEvent();
            }}
            className="w-full py-3 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] text-white text-xs font-semibold transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <span>Plan Another Event</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="text-center text-[11px] text-[#877568] dark:text-[#9E8B7C]">
            In-Platform Udhbhava Concierge · krishnaudhbhava@gmail.com
          </div>
        </div>
      </div>
    </div>
  );
}
