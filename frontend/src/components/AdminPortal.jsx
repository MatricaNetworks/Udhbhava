import React, { useEffect, useState } from 'react';
import {
  LogOut,
  Search,
  MessageSquare,
  Mic,
  FileText,
  Users,
  Calendar,
  MapPin,
  Phone,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Download,
  SlidersHorizontal,
} from 'lucide-react';
import LeadWorkspace from './LeadWorkspace';
import { apiFetch, buildWsUrl, formatINR, getStoredToken, STAGE_LABELS } from '../utils/api';

export default function AdminPortal({ currentUser, onLogout }) {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [selectedLeadId, setSelectedLeadId] = useState(null);

  const [callingNumber, setCallingNumber] = useState('');
  const [savingCallNum, setSavingCallNum] = useState(false);
  const [callSavedMsg, setCallSavedMsg] = useState('');

  const fetchLeadsAndSettings = async () => {
    setLoading(true);
    try {
      const [leadsRes, cfgRes] = await Promise.all([
        apiFetch('/api/leads'),
        apiFetch('/api/config/calling-line'),
      ]);
      if (leadsRes.ok) {
        setLeads(await leadsRes.json());
      }
      if (cfgRes.ok) {
        const cfg = await cfgRes.json();
        setCallingNumber(cfg.calling_number || '');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeadsAndSettings();

    const ws = new WebSocket(buildWsUrl('/ws/admin-feed'));
    ws.onmessage = (ev) => {
      try {
        const pkt = JSON.parse(ev.data);
        if (pkt?.data?.lead) {
          const updated = pkt.data.lead;
          setLeads((prev) => {
            const idx = prev.findIndex((l) => l.id === updated.id);
            if (idx >= 0) {
              const copy = [...prev];
              copy[idx] = { ...copy[idx], ...updated };
              return copy;
            }
            return [updated, ...prev];
          });
        } else {
          fetchLeadsAndSettings();
        }
      } catch {
        // Ignore
      }
    };
    return () => ws.close();
  }, []);

  const handleSaveCallingLine = async (e) => {
    e.preventDefault();
    setSavingCallNum(true);
    setCallSavedMsg('');
    try {
      const res = await apiFetch('/api/config/calling-line', {
        method: 'PUT',
        body: JSON.stringify({ calling_number: callingNumber }),
      });
      if (res.ok) {
        setCallSavedMsg('Official calling line updated.');
        setTimeout(() => setCallSavedMsg(''), 3500);
      }
    } finally {
      setSavingCallNum(false);
    }
  };

  const filteredLeads = leads.filter((l) => {
    const matchesStage = stageFilter === 'ALL' || l.lifecycle_stage === stageFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (l.reference_no || '').toLowerCase().includes(q) ||
      (l.contact_name || '').toLowerCase().includes(q) ||
      (l.contact_email || '').toLowerCase().includes(q) ||
      (l.place_name || l.location || '').toLowerCase().includes(q) ||
      (l.event_type || '').toLowerCase().includes(q);
    return matchesStage && matchesSearch;
  });

  const activeNegCount = leads.filter((l) =>
    ['IN_NEGOTIATION', 'QUOTE_SENT', 'FINAL_AGREED', 'TERMS_ACCEPTED', 'OTP_SENT'].includes(l.lifecycle_stage)
  ).length;
  const invoicedCount = leads.filter((l) => l.lifecycle_stage === 'INVOICE_GENERATED').length;
  const totalInvoicedValue = leads
    .filter((l) => l.lifecycle_stage === 'INVOICE_GENERATED')
    .reduce((sum, l) => sum + Number(l.latest_quote?.grand_total || l.estimated_total || 0), 0);

  return (
    <div className="min-h-screen bg-[#FAF5EE] dark:bg-[#110C09] text-[#1C1410] dark:text-[#FBF5EC]">
      {/* Top Operations Header */}
      <header className="sticky top-0 z-30 bg-[#FFFDF9]/95 dark:bg-[#18110D]/95 backdrop-blur-md border-b border-[#E2D5C5] dark:border-[#3A2C23]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/brand/udhbhava-mark.png" alt="Udhbhava" className="h-9 w-auto object-contain" />
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94204] dark:text-[#FA5A0F] block">
                Udhbhava Operations Desk
              </span>
              <h1 className="text-lg font-bold font-display">Quote, Negotiation &amp; Lead Manager</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right text-xs">
              <div className="font-bold">{currentUser?.name}</div>
              <div className="text-[11px] text-[#877568]">{currentUser?.email}</div>
            </div>
            <button
              type="button"
              onClick={fetchLeadsAndSettings}
              className="p-2 rounded-[8px] border border-[#E2D5C5] dark:border-[#3A2C23] hover:bg-[#F3EBE0] dark:hover:bg-[#221914]"
              title="Refresh leads"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="px-3.5 py-2 rounded-[8px] bg-[#C9362B]/10 text-[#C9362B] text-xs font-semibold flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-[14px] bg-[#FFFDF9] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23]">
            <span className="text-[10px] font-bold uppercase text-[#877568]">Total Leads</span>
            <div className="text-2xl font-bold font-display mt-1">{leads.length}</div>
          </div>
          <div className="p-4 rounded-[14px] bg-[#FFFDF9] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23]">
            <span className="text-[10px] font-bold uppercase text-[#877568]">Active Negotiations</span>
            <div className="text-2xl font-bold font-display text-[#D94204] mt-1">{activeNegCount}</div>
          </div>
          <div className="p-4 rounded-[14px] bg-[#FFFDF9] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23]">
            <span className="text-[10px] font-bold uppercase text-[#877568]">Invoices Issued</span>
            <div className="text-2xl font-bold font-display text-[#22C55E] mt-1">{invoicedCount}</div>
          </div>
          <div className="p-4 rounded-[14px] bg-[#FFFDF9] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23]">
            <span className="text-[10px] font-bold uppercase text-[#877568]">Confirmed Order Value</span>
            <div className="text-2xl font-bold font-display mt-1">{formatINR(totalInvoicedValue)}</div>
          </div>
        </div>

        {/* Official Desk Calling Line Configurator (Zero WhatsApp) */}
        <form
          onSubmit={handleSaveCallingLine}
          className="p-4 rounded-[14px] bg-[#FFFDF9] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-xs">
            <div className="w-8 h-8 rounded-[8px] bg-[#D94204]/10 text-[#D94204] flex items-center justify-center shrink-0">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold block">Chat Box Official Calling Line</span>
              <span className="text-[11px] text-[#877568]">
                Set or update the official voice calling line used by the Call button inside live lead chats.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={callingNumber}
              onChange={(e) => setCallingNumber(e.target.value)}
              placeholder="e.g. +91 80 XXXX XXXX (Pending)"
              className="h-9 px-3 rounded-[8px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs w-56"
            />
            <button
              type="submit"
              disabled={savingCallNum}
              className="h-9 px-4 rounded-[8px] bg-[#1C1410] dark:bg-[#D94204] text-white text-xs font-semibold shrink-0"
            >
              {savingCallNum ? 'Saving...' : 'Update Line'}
            </button>
            {callSavedMsg && <span className="text-[11px] text-[#22C55E] font-semibold">{callSavedMsg}</span>}
          </div>
        </form>

        {/* Search & Stage Filter */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#877568] absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Reference No, Host, Email, Place..."
              className="w-full h-10 pl-9 pr-3 rounded-[10px] bg-[#FFFDF9] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'NEW_LEAD', 'IN_NEGOTIATION', 'QUOTE_SENT', 'FINAL_AGREED', 'OTP_SENT', 'INVOICE_GENERATED'].map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStageFilter(st)}
                  className={`px-3 py-1.5 rounded-[8px] text-[11px] font-semibold border ${
                    stageFilter === st
                      ? 'bg-[#D94204] text-white border-[#D94204]'
                      : 'bg-[#FFFDF9] dark:bg-[#18110D] border-[#E2D5C5] dark:border-[#3A2C23] text-[#57483E] dark:text-[#D4C4B4]'
                  }`}
                >
                  {st === 'ALL' ? 'All Leads' : STAGE_LABELS[st]}
                </button>
              )
            )}
          </div>
        </div>

        {/* Leads Cards */}
        {loading ? (
          <div className="py-12 text-center text-sm text-[#877568]">Loading operations pipeline...</div>
        ) : filteredLeads.length === 0 ? (
          <div className="p-10 text-center rounded-[16px] bg-[#FFFDF9] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#877568]">
            No matching event leads found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredLeads.map((lead) => (
              <div
                key={lead.id}
                className="p-5 rounded-[16px] bg-[#FFFDF9] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] hover:border-[#D94204]/50 transition-all space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-[#D94204]/10 text-[#D94204]">
                      {lead.reference_no}
                    </span>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#C78A2B]/15 text-[#C78A2B]">
                      {STAGE_LABELS[lead.lifecycle_stage] || lead.status}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#877568] font-medium">
                    Round {lead.negotiation_rounds || 0}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold font-display capitalize">
                    {lead.event_type.replace('-', ' ')} · {lead.place_name || lead.location}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#57483E] dark:text-[#D4C4B4] mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#D94204]" />
                      {lead.event_date || 'N/A'} {lead.event_time ? `@ ${lead.event_time}` : ''}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#D94204]" />
                      {lead.guest_count} Guests
                    </span>
                  </div>
                  {lead.map_address && (
                    <p className="text-[11px] text-[#877568] mt-1 flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#D94204] shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{lead.map_address}</span>
                    </p>
                  )}
                </div>

                <div className="p-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold">{lead.contact_name}</div>
                    <div className="text-[11px] text-[#877568]">
                      {lead.contact_email} · {lead.contact_phone}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase text-[#877568] block">Latest Quote</span>
                    <span className="font-bold text-[#D94204] dark:text-[#FA5A0F]">
                      {lead.latest_quote ? formatINR(lead.latest_quote.grand_total) : 'Not Quoted Yet'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-3 text-[11px] text-[#877568]">
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" />
                      {lead.messages_count || 0} msgs
                    </span>
                    <span className="flex items-center gap-1">
                      <Mic className="w-3.5 h-3.5" />
                      {lead.recordings_count || 0} audio
                    </span>
                    {lead.invoice_number && (
                      <span className="text-[#22C55E] font-bold font-mono">{lead.invoice_number}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {lead.invoice_number && (
                      <a
                        href={`/api/invoices/${encodeURIComponent(lead.invoice_number)}/pdf?token=${encodeURIComponent(
                          getStoredToken()
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-9 px-3 rounded-[8px] border border-[#22C55E] text-[#22C55E] text-xs font-semibold flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedLeadId(lead.id)}
                      className="h-9 px-4 rounded-[8px] bg-[#D94204] hover:bg-[#B53402] text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Manage Quote &amp; Chat</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {selectedLeadId && (
        <LeadWorkspace
          leadId={selectedLeadId}
          mode="admin"
          currentUser={currentUser}
          callingNumberOverride={callingNumber}
          onClose={() => {
            setSelectedLeadId(null);
            fetchLeadsAndSettings();
          }}
          onLeadUpdated={(updated) => {
            setLeads((prev) => prev.map((l) => (l.id === updated.id ? { ...l, ...updated } : l)));
          }}
        />
      )}
    </div>
  );
}
