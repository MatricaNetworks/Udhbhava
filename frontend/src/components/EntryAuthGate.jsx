import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Mail,
  Phone,
  User,
  KeyRound,
  ArrowRight,
  RefreshCw,
  ArrowLeft,
  ShieldCheck,
  MapPin,
  MessageSquare,
  FileCheck2,
  Lock,
} from 'lucide-react';
import { saveAuthSession } from '../utils/api';

export default function EntryAuthGate({
  onLoginSuccess,
  onGoToOperations,
  onBackToExplore,
  initialMode = 'host',
  pendingNotice = '',
}) {
  const [mode, setMode] = useState(initialMode); // 'host' | 'returning'

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const [otpSent, setOtpSent] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (mode === 'host' && (!name.trim() || !phone.trim())) {
      setError('Please enter your Full Name, Email, and Phone Number to enter.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === 'host' ? '/api/auth/signup' : '/api/auth/send-user-otp';
      const body =
        mode === 'host'
          ? { name: name.trim(), email: email.trim().toLowerCase(), phone: phone.trim() }
          : { email: email.trim().toLowerCase() };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPendingEmail(data.email || email.trim().toLowerCase());
        setDemoOtp(data.otp_demo || '');
        setOtpSent(true);
      } else {
        setError(data.detail || 'Could not send verification code.');
      }
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!otp.trim() || otp.trim().length < 6) {
      setError('Enter the 6-digit verification code.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: pendingEmail, otp: otp.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.token) {
        saveAuthSession(data.token, data.user);
        onLoginSuccess(data.user, data.token);
      } else {
        setError(data.detail || 'Invalid verification code.');
      }
    } catch {
      setError('Network error during verification.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF5EE] dark:bg-[#110C09] text-[#1C1410] dark:text-[#FBF5EC] flex flex-col justify-between paper-texture">
      {/* Top Bar */}
      <header className="w-full border-b border-[#E2D5C5] dark:border-[#3A2C23] bg-[#FAF5EE]/90 dark:bg-[#110C09]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/brand/udhbhava-mark.png"
              alt="Udhbhava Emblem"
              className="h-9 w-auto object-contain"
            />
            <div className="flex flex-col leading-none">
              <span className="text-xl font-semibold font-display tracking-[0.1em] uppercase text-[#D94204] dark:text-[#FA5A0F]">
                UDHBHAVA
              </span>
              <span className="text-[8px] font-semibold tracking-[0.24em] uppercase text-[#57483E] dark:text-[#D4C4B4] mt-0.5">
                Event Production
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onBackToExplore && (
              <button
                type="button"
                onClick={onBackToExplore}
                className="text-xs font-semibold text-[#1C1410] dark:text-[#FBF5EC] hover:text-[#D94204] dark:hover:text-[#FA5A0F] flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[#E2D5C5] dark:border-[#3A2C23] bg-[#FFFDF9] dark:bg-[#18110D]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Explore Website</span>
              </button>
            )}
            <button
              type="button"
              onClick={onGoToOperations}
              className="text-xs font-semibold text-[#57483E] dark:text-[#D4C4B4] hover:text-[#D94204] dark:hover:text-[#FA5A0F] flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[#E2D5C5] dark:border-[#3A2C23] bg-[#FFFDF9] dark:bg-[#18110D]"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Operations Desk</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Portal */}
      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Editorial Showcase */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] uppercase text-[#D94204] dark:text-[#FA5A0F]">
              <span className="w-6 h-[1.5px] bg-[#D94204]" />
              <span>Private Member &amp; Host Access</span>
            </div>

            <h1 className="hero-headline text-[#1C1410] dark:text-[#FBF5EC]">
              Sign in to craft your <span className="italic text-[#D94204] dark:text-[#FA5A0F]">celebration.</span>
            </h1>

            <p className="text-sm sm:text-base text-[#57483E] dark:text-[#D4C4B4] leading-relaxed max-w-lg">
              Every event brief, OpenStreetMap location disclosure, live negotiation channel, voice briefing, and OTP-verified final invoice lives securely inside your Udhbhava workspace.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                {
                  icon: <MapPin className="w-4 h-4 text-[#D94204]" />,
                  title: 'Exact Map Disclosure',
                  desc: 'Pin exact event venue, date, time & guest headcount on OpenStreetMap.',
                },
                {
                  icon: <MessageSquare className="w-4 h-4 text-[#D94204]" />,
                  title: 'Live Negotiation Room',
                  desc: 'Real-time WebSocket chat, inbuilt audio & video calls, audio recordings & callbacks.',
                },
                {
                  icon: <Sparkles className="w-4 h-4 text-[#C78A2B]" />,
                  title: 'Add-ons & Revisions',
                  desc: 'Multi-round itemized quotations with tailored add-ons & adjustments.',
                },
                {
                  icon: <FileCheck2 className="w-4 h-4 text-[#22C55E]" />,
                  title: 'OTP-Verified Invoice',
                  desc: 'Accept Terms & verify via 6-digit OTP to issue your official order invoice.',
                },
              ].map((feat) => (
                <div
                  key={feat.title}
                  className="p-3.5 rounded-[12px] bg-[#FFFDF9] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] space-y-1"
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                    {feat.icon}
                    <span>{feat.title}</span>
                  </div>
                  <p className="text-[11px] text-[#877568] dark:text-[#9E8B7C] leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Auth Card */}
          <div className="lg:col-span-6">
            <div className="bg-[#FFFDF9] dark:bg-[#18110D] rounded-[22px] border border-[#E2D5C5] dark:border-[#3A2C23] shadow-2xl p-6 sm:p-8 space-y-5">
              {!otpSent ? (
                <>
                  {pendingNotice && (
                    <div className="p-3 rounded-[10px] bg-[#D94204]/10 border border-[#D94204]/25 text-xs font-medium text-[#D94204] dark:text-[#FA5A0F]">
                      {pendingNotice}
                    </div>
                  )}

                  <div className="flex items-center justify-between border-b border-[#E2D5C5] dark:border-[#3A2C23] pb-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#D94204] dark:text-[#FA5A0F]">
                        Step 1 of 2 · Host Verification
                      </span>
                      <h2 className="text-xl font-bold font-display text-[#1C1410] dark:text-[#FBF5EC] mt-0.5">
                        {mode === 'host' ? 'Sign Up to Proceed With Your Event' : 'Sign In With Registered Email'}
                      </h2>
                    </div>
                  </div>

                  {/* Mode Toggle */}
                  <div className="grid grid-cols-2 p-1 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23]">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('host');
                        setError('');
                      }}
                      className={`py-2 rounded-[8px] text-xs font-bold transition-all ${
                        mode === 'host'
                          ? 'bg-white dark:bg-[#2C211B] text-[#D94204] dark:text-[#FBF5EC] shadow-xs'
                          : 'text-[#877568] hover:text-[#1C1410] dark:hover:text-white'
                      }`}
                    >
                      Sign Up (New Host)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('returning');
                        setError('');
                      }}
                      className={`py-2 rounded-[8px] text-xs font-bold transition-all ${
                        mode === 'returning'
                          ? 'bg-white dark:bg-[#2C211B] text-[#D94204] dark:text-[#FBF5EC] shadow-xs'
                          : 'text-[#877568] hover:text-[#1C1410] dark:hover:text-white'
                      }`}
                    >
                      Sign In (Returning)
                    </button>
                  </div>

                  <form onSubmit={handleSendOtp} className="space-y-4">
                    {mode === 'host' && (
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                          Full Name *
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-[#877568] absolute left-3 top-3.5" />
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Ananya Sharma"
                            className="w-full h-11 pl-9 pr-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                        Email Address *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#877568] absolute left-3 top-3.5" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="host@example.com"
                          className="w-full h-11 pl-9 pr-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                        />
                      </div>
                    </div>

                    {mode === 'host' && (
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                          Phone Number *
                        </label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-[#877568] absolute left-3 top-3.5" />
                          <input
                            type="tel"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                            className="w-full h-11 pl-9 pr-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                          />
                        </div>
                      </div>
                    )}

                    {error && (
                      <div className="text-xs text-[#C9362B] bg-[#C9362B]/10 p-2.5 rounded-[8px] border border-[#C9362B]/20 text-center">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full h-12 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] text-white text-sm font-semibold shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {loading ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <span>Send Verification OTP &amp; Enter</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                </>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="text-center pb-1">
                    <div className="w-12 h-12 rounded-full bg-[#D94204]/10 text-[#D94204] flex items-center justify-center mx-auto mb-2">
                      <KeyRound className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold font-display text-[#1C1410] dark:text-[#FBF5EC]">
                      Verify Your OTP
                    </h2>
                    <p className="text-xs text-[#57483E] dark:text-[#D4C4B4] mt-1">
                      6-digit verification code sent to{' '}
                      <strong className="text-[#D94204] dark:text-[#FA5A0F] font-mono">{pendingEmail}</strong>
                    </p>
                  </div>

                  {demoOtp && (
                    <div
                      onClick={() => setOtp(demoOtp)}
                      className="cursor-pointer p-3 rounded-[10px] bg-[#D94204]/10 border border-[#D94204]/30 text-center hover:bg-[#D94204]/15 transition-colors"
                    >
                      <span className="text-xs font-medium text-[#D94204] dark:text-[#FA5A0F] flex items-center justify-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>
                          Demo OTP: <strong className="font-mono text-sm tracking-widest">{demoOtp}</strong> (Click to auto-fill)
                        </span>
                      </span>
                    </div>
                  )}

                  <input
                    type="text"
                    maxLength={6}
                    required
                    autoFocus
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="• • • • • •"
                    className="w-full h-12 px-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-center font-mono text-2xl tracking-[0.45em] text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                  />

                  {error && (
                    <div className="text-xs text-[#C9362B] bg-[#C9362B]/10 p-2.5 rounded-[8px] border border-[#C9362B]/20 text-center">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] text-white text-sm font-semibold shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Verify &amp; Enter Udhbhava</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-between text-xs text-[#877568] pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtp('');
                        setError('');
                      }}
                      className="flex items-center gap-1 hover:text-[#1C1410] dark:hover:text-white"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Change Details</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="text-[#D94204] font-semibold hover:underline"
                    >
                      Resend OTP
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="py-4 px-4 text-center text-[11px] text-[#877568] border-t border-[#E2D5C5] dark:border-[#3A2C23]">
        © 2026 Udhbhava Event Production · Verified In-Platform Quotations &amp; Event Execution Across Karnataka
      </footer>
    </div>
  );
}
