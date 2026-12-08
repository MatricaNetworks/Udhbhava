import React, { useEffect, useState } from 'react';
import {
  Eye,
  LogOut,
  Users,
  FileText,
  Download,
  Search,
  Radio,
  Mic,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  BadgeCheck,
} from 'lucide-react';
import LeadWorkspace from './LeadWorkspace';
import { apiFetch, buildWsUrl, formatINR, getStoredToken, STAGE_LABELS } from '../utils/api';

export default function SuperAdminPortal({ currentUser, onLogout }) {
  const [tab, setTab] = useState('contacts'); // 'contacts' | 'leads' | 'live' | 'invoices'
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [liveEvents, setLiveEvents] = useState([]);
  const [watchingLeadId, setWatchingLeadId] = useState(null);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/oversight/dashboard');
      if (res.ok) {
        setDashboard(await res.json());
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();

    const ws = new WebSocket(buildWsUrl('/ws/oversight'));
    ws.onmessage = (ev) => {
      try {
        const pkt = JSON.parse(ev.data);
        setLiveEvents((prev) => [
          {
            id: `${Date.now()}-${Math.random()}`,
            type: pkt.type,
            leadId: pkt.lead_id,
            timestamp: pkt.timestamp || new Date().toISOString(),
            summary:
              pkt.data?.message?.content ||
              pkt.data?.lead?.reference_no ||
              pkt.data?.email ||
              'Platform activity',
            actor:
              pkt.data?.message?.sender_name ||
              pkt.data?.name ||
              pkt.data?.lead?.contact_name ||
              'System',
          },
          ...prev.slice(0, 79),
        ]);
        loadDashboard();
      } catch {
        // Ignore malformed
      }
    };
    return () => ws.close();
  }, []);

  const metrics = dashboard?.metrics || {};
  const contacts = dashboard?.contacts || [];
  const leads = dashboard?.leads || [];
  const invoices = dashboard?.invoices || [];

  const q = search.trim().toLowerCase();

  const filteredContacts = contacts.filter((c) => {
    const matchesStage = stageFilter === 'ALL' || c.latest_stage === stageFilter;
    const matchesQ =
      !q ||
      (c.name || '').toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q) ||
      (c.latest_event || '').toLowerCase().includes(q);
    return matchesStage && matchesQ;
  });

  const filteredLeads = leads.filter((l) => {
    const matchesStage = stageFilter === 'ALL' || l.lifecycle_stage === stageFilter;
    const matchesQ =
      !q ||
      (l.reference_no || '').toLowerCase().includes(q) ||
      (l.contact_name || '').toLowerCase().includes(q) ||
      (l.contact_email || '').toLowerCase().includes(q) ||
      (l.contact_phone || '').toLowerCase().includes(q) ||
      (l.place_name || l.location || '').toLowerCase().includes(q);
    return matchesStage && matchesQ;
  });

  const exportCsvUrl = `/api/oversight/contacts/export?token=${encodeURIComponent(getStoredToken())}`;

  return (
    <div className="min-h-screen bg-[#0D0A08] text-[#FBF5EC]">
      {/* Top Executive Oversight Bar */}
      <header className="sticky top-0 z-30 bg-[#140F0C]/95 backdrop-blur-md border-b border-[#3A2C23]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[10px] bg-[#7C3AED]/15 text-[#A78BFA] border border-[#7C3AED]/30 flex items-center justify-center">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A78BFA]">
                  Silent Executive Oversight
                </span>
                <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">
                  MONITOR-ONLY · INVISIBLE TO ADMIN
                </span>
              </div>
              <h1 className="text-lg font-bold font-display">Udhbhava Contact Registry &amp; Deal Surveillance</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadDashboard}
              className="p-2 rounded-[8px] border border-[#3A2C23] hover:bg-[#221914] text-[#D4C4B4]"
              title="Refresh Oversight Feed"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="px-3.5 py-2 rounded-[8px] bg-[#C9362B]/15 text-[#F87171] border border-[#C9362B]/30 text-xs font-semibold flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit Oversight</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Metrics Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {[
            { label: 'Captured Contacts', val: metrics.total_contacts ?? 0, accent: 'text-[#A78BFA]' },
            { label: 'Total Leads', val: metrics.total_leads ?? 0, accent: 'text-[#FBF5EC]' },
            { label: 'In Negotiation', val: metrics.active_negotiations ?? 0, accent: 'text-[#FA5A0F]' },
            { label: 'Recordings Logged', val: metrics.total_recordings ?? 0, accent: 'text-[#E4B35A]' },
            { label: 'Discounts Granted', val: formatINR(metrics.total_discounts_offered ?? 0), accent: 'text-[#F87171]' },
            { label: 'Verified Revenue', val: formatINR(metrics.total_invoiced_revenue ?? 0), accent: 'text-[#22C55E]' },
          ].map((m) => (
            <div key={m.label} className="p-4 rounded-[14px] bg-[#18110D] border border-[#3A2C23]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#9E8B7C] block">
                {m.label}
              </span>
              <span className={`text-xl font-bold font-display mt-1 block ${m.accent}`}>{m.val}</span>
            </div>
          ))}
        </div>

        {/* Navigation Tabs & Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'contacts', label: `All Collected Contacts (${contacts.length})` },
              { id: 'leads', label: `All Leads & Negotiations (${leads.length})` },
              { id: 'live', label: `Live Stream (${liveEvents.length})` },
              { id: 'invoices', label: `Final Invoices (${invoices.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-4 py-2 rounded-[10px] text-xs font-bold transition-all border ${
                  tab === t.id
                    ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                    : 'bg-[#18110D] text-[#D4C4B4] border-[#3A2C23] hover:border-[#7C3AED]/50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#9E8B7C] absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter name, phone, email, ref..."
                className="h-9 pl-8 pr-3 rounded-[9px] bg-[#18110D] border border-[#3A2C23] text-xs text-[#FBF5EC] w-64"
              />
            </div>

            {tab === 'contacts' && (
              <a
                href={exportCsvUrl}
                className="h-9 px-3.5 rounded-[9px] bg-[#22C55E] hover:bg-[#16A34A] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Contacts CSV</span>
              </a>
            )}
          </div>
        </div>

        {loading && !dashboard ? (
          <div className="py-16 text-center text-sm text-[#9E8B7C]">Loading Oversight Registry...</div>
        ) : (
          <>
            {/* TAB 1: COLLECTED CONTACTS VAULT */}
            {tab === 'contacts' && (
              <div className="rounded-[16px] bg-[#18110D] border border-[#3A2C23] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#221914] text-[#9E8B7C] uppercase text-[10px] tracking-wider border-b border-[#3A2C23]">
                      <tr>
                        <th className="py-3 px-4">Client Name</th>
                        <th className="py-3 px-4">Phone Number</th>
                        <th className="py-3 px-4">Email Address</th>
                        <th className="py-3 px-4">Source</th>
                        <th className="py-3 px-4">Leads</th>
                        <th className="py-3 px-4">Invoices</th>
                        <th className="py-3 px-4">Deal Value</th>
                        <th className="py-3 px-4">Current Stage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#3A2C23]">
                      {filteredContacts.map((c, idx) => (
                        <tr key={`${c.email}-${idx}`} className="hover:bg-[#221914]/60">
                          <td className="py-3 px-4 font-bold text-[#FBF5EC]">{c.name}</td>
                          <td className="py-3 px-4 font-mono text-[#FA5A0F]">{c.phone}</td>
                          <td className="py-3 px-4 text-[#D4C4B4]">{c.email}</td>
                          <td className="py-3 px-4 text-[#9E8B7C]">{c.source}</td>
                          <td className="py-3 px-4 font-bold">{c.leads_count}</td>
                          <td className="py-3 px-4 font-bold text-[#22C55E]">{c.invoices_count}</td>
                          <td className="py-3 px-4 font-bold">{formatINR(c.total_invoiced_value)}</td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#221914] border border-[#3A2C23] text-[#E4B35A]">
                              {STAGE_LABELS[c.latest_stage] || c.latest_stage}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {filteredContacts.length === 0 && (
                        <tr>
                          <td colSpan={8} className="py-8 text-center text-[#9E8B7C]">
                            No contacts match the current filter.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 2: ALL LEADS & NEGOTIATIONS (READ-ONLY WATCH) */}
            {tab === 'leads' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="p-5 rounded-[16px] bg-[#18110D] border border-[#3A2C23] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-[#7C3AED]/15 text-[#A78BFA]">
                          {lead.reference_no}
                        </span>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#221914] border border-[#3A2C23] text-[#E4B35A]">
                          {STAGE_LABELS[lead.lifecycle_stage] || lead.status}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#9E8B7C]">
                        Round {lead.negotiation_rounds || 0}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold font-display capitalize">
                        {lead.event_type.replace('-', ' ')} · {lead.place_name || lead.location}
                      </h3>
                      <p className="text-xs text-[#9E8B7C] mt-0.5">
                        {lead.contact_name} · {lead.contact_phone} · {lead.contact_email}
                      </p>
                      <p className="text-[11px] text-[#9E8B7C] mt-0.5">
                        {lead.event_date} @ {lead.event_time || 'TBD'} · {lead.guest_count} guests
                      </p>
                    </div>

                    <div className="p-3 rounded-[10px] bg-[#221914] border border-[#3A2C23] flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3 text-[#D4C4B4]">
                        <span className="flex items-center gap-1">
                          <MessageSquare className="w-3.5 h-3.5 text-[#A78BFA]" />
                          {lead.messages_count}
                        </span>
                        <span className="flex items-center gap-1">
                          <Mic className="w-3.5 h-3.5 text-[#FA5A0F]" />
                          {lead.recordings_count}
                        </span>
                        {lead.latest_quote?.discount_amount > 0 && (
                          <span className="text-[#F87171]">
                            Disc: -{formatINR(lead.latest_quote.discount_amount)}
                          </span>
                        )}
                      </div>
                      <div className="font-bold text-[#FA5A0F]">
                        {lead.latest_quote ? formatINR(lead.latest_quote.grand_total) : 'Unquoted'}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      {lead.invoice_number ? (
                        <span className="text-xs font-mono font-bold text-[#22C55E]">
                          {lead.invoice_number}
                        </span>
                      ) : (
                        <span className="text-[11px] text-[#9E8B7C]">Monitoring active</span>
                      )}

                      <button
                        type="button"
                        onClick={() => setWatchingLeadId(lead.id)}
                        className="h-9 px-4 rounded-[8px] bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect Live Room (Silent)</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 3: REAL-TIME LIVE OVERSIGHT STREAM */}
            {tab === 'live' && (
              <div className="rounded-[16px] bg-[#18110D] border border-[#3A2C23] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#22C55E]">
                    <Radio className="w-4 h-4 animate-pulse" />
                    <span>Live WebSocket Oversight Stream Active</span>
                  </div>
                  <span className="text-[11px] text-[#9E8B7C]">
                    Captures new contacts, chats, voice recordings, add-ons, discounts &amp; invoices in real time
                  </span>
                </div>

                {liveEvents.length === 0 ? (
                  <div className="py-10 text-center text-xs text-[#9E8B7C]">
                    Listening quietly on `/ws/oversight`. Any user or admin action will stream here immediately.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[500px] overflow-y-auto">
                    {liveEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-3 rounded-[10px] bg-[#221914] border border-[#3A2C23] flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <span className="px-2 py-0.5 rounded bg-[#7C3AED]/20 text-[#A78BFA] font-mono text-[10px] mr-2">
                            {ev.type}
                          </span>
                          <strong className="mr-1.5">{ev.actor}:</strong>
                          <span className="text-[#D4C4B4]">{ev.summary}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {ev.leadId && (
                            <button
                              type="button"
                              onClick={() => setWatchingLeadId(ev.leadId)}
                              className="text-[11px] text-[#A78BFA] hover:underline"
                            >
                              Watch Lead #{ev.leadId}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: FINALIZED INVOICES LEDGER */}
            {tab === 'invoices' && (
              <div className="rounded-[16px] bg-[#18110D] border border-[#3A2C23] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#221914] text-[#9E8B7C] uppercase text-[10px] tracking-wider border-b border-[#3A2C23]">
                      <tr>
                        <th className="py-3 px-4">Invoice #</th>
                        <th className="py-3 px-4">Client Contact</th>
                        <th className="py-3 px-4">Event &amp; Venue</th>
                        <th className="py-3 px-4">Rounds</th>
                        <th className="py-3 px-4">Discount</th>
                        <th className="py-3 px-4">Grand Total</th>
                        <th className="py-3 px-4">OTP Verified</th>
                        <th className="py-3 px-4">PDF</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#3A2C23]">
                      {invoices.map((inv) => (
                        <tr key={inv.id} className="hover:bg-[#221914]/60">
                          <td className="py-3 px-4 font-mono font-bold text-[#22C55E]">
                            {inv.invoice_number}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold">{inv.client_name}</div>
                            <div className="text-[11px] text-[#9E8B7C]">
                              {inv.client_phone} · {inv.client_email}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="capitalize font-semibold">{inv.event_type}</div>
                            <div className="text-[11px] text-[#9E8B7C]">
                              {inv.event_date} @ {inv.event_time} · {inv.place_name}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-bold">{inv.negotiation_rounds}</td>
                          <td className="py-3 px-4 text-[#F87171]">-{formatINR(inv.discount_amount)}</td>
                          <td className="py-3 px-4 font-bold text-[#FA5A0F]">{formatINR(inv.grand_total)}</td>
                          <td className="py-3 px-4 text-[11px] text-[#9E8B7C]">{inv.otp_verified_at}</td>
                          <td className="py-3 px-4">
                            <a
                              href={`/api/invoices/${encodeURIComponent(
                                inv.invoice_number
                              )}/pdf?token=${encodeURIComponent(getStoredToken())}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 rounded bg-[#22C55E]/15 text-[#22C55E] font-semibold inline-flex items-center gap-1"
                            >
                              <Download className="w-3 h-3" />
                              <span>PDF</span>
                            </a>
                          </td>
                        </tr>
                      ))}
                      {invoices.length === 0 && (
                        <tr>
                          <td colSpan={8} className="py-8 text-center text-[#9E8B7C]">
                            No verified final invoices issued yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {watchingLeadId && (
        <LeadWorkspace
          leadId={watchingLeadId}
          mode="super_admin"
          currentUser={currentUser}
          onClose={() => {
            setWatchingLeadId(null);
            loadDashboard();
          }}
        />
      )}
    </div>
  );
}
