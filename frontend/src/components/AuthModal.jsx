import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  ArrowRight, 
  UserCheck, 
  Mail, 
  Phone, 
  KeyRound, 
  ShieldCheck, 
  RefreshCw,
  ArrowLeft,
  Building2,
  CheckCircle2,
  User
} from 'lucide-react';

import { saveAuthSession } from '../utils/api';

export default function AuthModal({ isOpen, onClose, onLoginSuccess, initialTab = 'user' }) {
  const [activeTab, setActiveTab] = useState(initialTab); // 'user' | 'vendor'
  
  // User Form fields (Authentication is 100% Email OTP)
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [userPhone, setUserPhone] = useState('');

  // Vendor Form fields (Authentication is 100% Email OTP)
  const [vendorCompany, setVendorCompany] = useState('');
  const [vendorEmail, setVendorEmail] = useState('');
  const [vendorPhone, setVendorPhone] = useState('');
  const [vendorCategory, setVendorCategory] = useState('Decor & Floral Styling');

  // OTP State Machine
  const [otpSent, setOtpSent] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loggedInProfile, setLoggedInProfile] = useState(null);

  const handleReset = () => {
    setOtpSent(false);
    setOtp('');
    setErrorMsg('');
    setDemoOtp('');
    setPendingEmail('');
    setIsLoading(false);
    setLoggedInProfile(null);
  };

  useEffect(() => {
    if (isOpen) {
      handleReset();
      if (initialTab) {
        setActiveTab(initialTab);
      }
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  // 1. Send OTP to USER Email
  const handleUserSendOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!userEmail.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/send-user-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: userName.trim() || undefined,
          email: userEmail.trim().toLowerCase(),
          phone: userPhone.trim() || '+91 98000 00000'
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPendingEmail(userEmail.trim().toLowerCase());
        setOtpSent(true);
        if (data.otp_demo) {
          setDemoOtp(data.otp_demo);
        }
      } else {
        setErrorMsg(data.detail || 'Could not send verification code.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Network connection error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Send OTP to VENDOR Email
  const handleVendorSendOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!vendorCompany.trim() || !vendorEmail.trim() || !vendorPhone.trim()) {
      setErrorMsg('Please enter Company Name, Business Email, and Phone Number.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/send-vendor-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company_name: vendorCompany.trim(),
          email: vendorEmail.trim().toLowerCase(),
          phone: vendorPhone.trim(),
          category: vendorCategory
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPendingEmail(vendorEmail.trim().toLowerCase());
        setOtpSent(true);
        if (data.otp_demo) {
          setDemoOtp(data.otp_demo);
        }
      } else {
        setErrorMsg(data.detail || 'Could not register vendor.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Verify EMAIL OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!otp.trim() || otp.trim().length < 6) {
      setErrorMsg('Please enter the 6-digit code received on your email.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: pendingEmail,
          otp: otp.trim()
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        if (data.token) {
          saveAuthSession(data.token, data.user);
        }
        setLoggedInProfile(data.user);
        if (onLoginSuccess) {
          onLoginSuccess(data.user, data.token);
        }
        setTimeout(() => {
          onClose();
          handleReset();
        }, 1200);
      } else {
        setErrorMsg(data.detail || 'Invalid or expired OTP code. Please retry.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error during verification.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 transition-all">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#18110D] rounded-[20px] sm:rounded-[24px] shadow-2xl border border-[#E2D5C5] dark:border-[#3A2C23] overflow-hidden my-4 sm:my-8 max-h-[92vh] flex flex-col animate-fade-in">
        
        {/* Header - Compact & Responsive */}
        <div className="px-4 py-4 sm:px-6 sm:py-5 border-b border-[#E2D5C5] dark:border-[#3A2C23] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-[8px] bg-[#D94204]/10 text-[#D94204] dark:text-[#FA5A0F] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="truncate">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#877568] dark:text-[#9E8B7C] block truncate">
                Udhbhava Access Studio
              </span>
              <h3 className="text-sm sm:text-base font-bold font-display text-[#1C1410] dark:text-[#FBF5EC] truncate">
                {loggedInProfile 
                  ? "Authentication Verified" 
                  : otpSent 
                  ? "Enter Email OTP" 
                  : activeTab === 'vendor' 
                  ? "Vendor Partner Portal" 
                  : "User / Event Host Access"}
              </h3>
            </div>
          </div>

          <button
            onClick={() => {
              onClose();
              handleReset();
            }}
            className="p-2 rounded-full text-[#877568] hover:text-[#1C1410] dark:hover:text-white hover:bg-[#EAE0D2] dark:hover:bg-[#2C211B] transition-colors shrink-0"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          
          {loggedInProfile ? (
            /* Success State */
            <div className="text-center py-6 sm:py-8 space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#22C55E]/15 text-[#22C55E] flex items-center justify-center mx-auto shadow-sm">
                <UserCheck className="w-7 h-7" />
              </div>
              <div>
                <h4 className="text-lg sm:text-xl font-bold font-display text-[#1C1410] dark:text-[#FBF5EC]">
                  {loggedInProfile.role === 'vendor' ? "Welcome, Vendor Partner!" : "Welcome Back, Host!"}
                </h4>
                <p className="text-xs sm:text-sm text-[#57483E] dark:text-[#D4C4B4] mt-1 break-words">
                  Logged in as <strong className="text-[#1C1410] dark:text-[#FBF5EC]">{loggedInProfile.company_name || loggedInProfile.name}</strong>
                </p>
              </div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs font-mono text-[#D94204] dark:text-[#FA5A0F]">
                <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
                <span>ID: #{loggedInProfile.id} · Role: {loggedInProfile.role.toUpperCase()}</span>
              </div>
            </div>
          ) : otpSent ? (
            /* EMAIL OTP VERIFICATION SCREEN (100% Email OTP) */
            <form onSubmit={handleVerifyOtp} className="space-y-4 sm:space-y-5">
              <div className="text-center pb-1">
                <div className="w-12 h-12 rounded-full bg-[#D94204]/10 text-[#D94204] dark:text-[#FA5A0F] flex items-center justify-center mx-auto mb-2">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                  Check Your Inbox
                </h4>
                <p className="text-xs text-[#57483E] dark:text-[#D4C4B4] mt-1">
                  We've sent a 6-digit verification passcode directly to your email:
                </p>
                <span className="text-xs sm:text-sm font-bold text-[#D94204] dark:text-[#FA5A0F] font-mono break-all mt-1 block">
                  {pendingEmail}
                </span>
              </div>

              {/* Instant Dev/Demo OTP Chip for Effortless Testing */}
              {demoOtp && (
                <div 
                  onClick={() => setOtp(demoOtp)}
                  className="cursor-pointer p-2.5 sm:p-3 rounded-[12px] bg-[#D94204]/10 border border-[#D94204]/30 text-center hover:bg-[#D94204]/15 transition-colors"
                  title="Click to auto-fill"
                >
                  <span className="text-[11px] sm:text-xs font-medium text-[#D94204] dark:text-[#FA5A0F] flex items-center justify-center gap-1.5 flex-wrap">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Email OTP: <strong className="font-mono text-sm tracking-widest">{demoOtp}</strong> (Click to auto-fill)</span>
                  </span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1.5 text-center">
                  Enter 6-Digit Email Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  autoFocus
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="• • • • • •"
                  className="w-full h-12 px-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-center font-mono text-xl sm:text-2xl tracking-[0.4em] sm:tracking-[0.5em] text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                />
              </div>

              {errorMsg && (
                <div className="text-xs text-[#C9362B] bg-[#C9362B]/10 p-2.5 rounded-[8px] border border-[#C9362B]/20 text-center">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 sm:h-12 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] text-white text-xs sm:text-sm font-semibold shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Verify Email OTP & Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="pt-2 flex items-center justify-between text-xs text-[#877568] dark:text-[#9E8B7C]">
                <button
                  type="button"
                  onClick={handleReset}
                  className="hover:text-[#1C1410] dark:hover:text-white flex items-center gap-1 py-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change Email</span>
                </button>
                <button
                  type="button"
                  onClick={activeTab === 'user' ? handleUserSendOtp : handleVendorSendOtp}
                  className="text-[#D94204] dark:text-[#FA5A0F] hover:underline py-1 font-semibold"
                >
                  Resend OTP to Email
                </button>
              </div>
            </form>
          ) : (
            /* TABBED INTERFACE: USER vs VENDOR (Pure Email OTP) */
            <div className="space-y-4 sm:space-y-5">
              
              {/* Top Navigation Tabs - Touch & Narrow Screen Friendly */}
              <div className="grid grid-cols-2 p-1 rounded-[12px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23]">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('user');
                    setErrorMsg('');
                  }}
                  className={`py-2.5 px-2 rounded-[9px] text-xs font-bold transition-all flex items-center justify-center gap-1.5 sm:gap-2 truncate ${
                    activeTab === 'user'
                      ? 'bg-white dark:bg-[#2C211B] text-[#D94204] dark:text-[#FBF5EC] shadow-sm'
                      : 'text-[#877568] hover:text-[#1C1410] dark:hover:text-white'
                  }`}
                >
                  <User className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">User / Host</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('vendor');
                    setErrorMsg('');
                  }}
                  className={`py-2.5 px-2 rounded-[9px] text-xs font-bold transition-all flex items-center justify-center gap-1.5 sm:gap-2 truncate ${
                    activeTab === 'vendor'
                      ? 'bg-white dark:bg-[#2C211B] text-[#D94204] dark:text-[#FBF5EC] shadow-sm'
                      : 'text-[#877568] hover:text-[#1C1410] dark:hover:text-white'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Vendor Partner</span>
                </button>
              </div>

              {/* TAB 1: USER / HOST LOGIN (100% EMAIL OTP) */}
              {activeTab === 'user' ? (
                <form onSubmit={handleUserSendOtp} className="space-y-3.5 sm:space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                      Email Address * (For OTP Code)
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#877568] absolute left-3 top-3.5" />
                      <input
                        type="email"
                        required
                        autoFocus
                        value={userEmail}
                        onChange={(e) => setUserEmail(e.target.value)}
                        placeholder="siddharth@example.com"
                        className="w-full h-11 pl-9 pr-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                        Full Name (Optional)
                      </label>
                      <input
                        type="text"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        placeholder="Siddharth Varma"
                        className="w-full h-10 px-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                        Phone (Optional)
                      </label>
                      <input
                        type="tel"
                        value={userPhone}
                        onChange={(e) => setUserPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full h-10 px-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                      />
                    </div>
                  </div>

                  <p className="text-[11px] text-[#877568] dark:text-[#9E8B7C] leading-relaxed">
                    100% passwordless security. We dispatch a 6-digit verification code directly to your email. No password to remember.
                  </p>

                  {errorMsg && (
                    <div className="text-xs text-[#C9362B] bg-[#C9362B]/10 p-2.5 rounded-[8px] border border-[#C9362B]/20 text-center">
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-11 sm:h-12 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] text-white text-xs sm:text-sm font-semibold shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 min-h-[44px]"
                  >
                    {isLoading ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <span>Send 6-Digit OTP to Email</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                /* TAB 2: VENDOR PARTNER ACCESS (100% EMAIL OTP & FREE TIER) */
                <form onSubmit={handleVendorSendOtp} className="space-y-3.5 sm:space-y-4">
                  
                  {/* Vendor Value Proposition & Free Tier Banner */}
                  <div className="p-3 sm:p-4 rounded-[14px] bg-[#D94204]/10 dark:bg-[#D94204]/15 border border-[#D94204]/25 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-bold text-[#D94204] dark:text-[#FA5A0F] flex items-center gap-1.5 uppercase tracking-wider">
                        <Sparkles className="w-3.5 h-3.5" />
                        Vendor Partner Privileges
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#22C55E] text-white">
                        Free Tier: 3 Events Included
                      </span>
                    </div>

                    <p className="text-[11px] sm:text-xs text-[#57483E] dark:text-[#D4C4B4] leading-relaxed">
                      Partner registration is complimentary with no upfront payment or payment gateways required. Our team reviews and activates verified event specialists directly.
                    </p>

                    <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-[#1C1410] dark:text-[#FBF5EC]">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                        <span className="truncate">3 Free Event Leads</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                        <span className="truncate">In-Platform Lead Desk</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                        <span className="truncate">Zero Upfront Fee</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                        <span className="truncate">Dedicated Support Lead</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                      Company / Business Name *
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-[#877568] absolute left-3 top-3.5" />
                      <input
                        type="text"
                        required
                        value={vendorCompany}
                        onChange={(e) => setVendorCompany(e.target.value)}
                        placeholder="e.g. Sanskriti Decorators & Florists"
                        className="w-full h-11 pl-9 pr-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs sm:text-sm text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                        Business Email * (For OTP)
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#877568] absolute left-3 top-3.5" />
                        <input
                          type="email"
                          required
                          value={vendorEmail}
                          onChange={(e) => setVendorEmail(e.target.value)}
                          placeholder="contact@sanskriti.com"
                          className="w-full h-11 pl-9 pr-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs sm:text-sm text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                        Phone Number *
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[#877568] absolute left-3 top-3.5" />
                        <input
                          type="tel"
                          required
                          value={vendorPhone}
                          onChange={(e) => setVendorPhone(e.target.value)}
                          placeholder="+91 98220 12345"
                          className="w-full h-11 pl-9 pr-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs sm:text-sm text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                      Primary Service Category
                    </label>
                    <select
                      value={vendorCategory}
                      onChange={(e) => setVendorCategory(e.target.value)}
                      className="w-full h-11 px-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs sm:text-sm text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                    >
                      <option value="Decor & Floral Styling">Decor & Floral Styling</option>
                      <option value="Event Venues & Lawns">Event Venues & Lawns</option>
                      <option value="Catering & Master Chefs">Catering & Master Chefs</option>
                      <option value="Photography & Cinematography">Photography & Cinematography</option>
                      <option value="DJ, Sound & Acoustics">DJ, Sound & Acoustics</option>
                      <option value="Makeup & Bridal Styling">Makeup & Bridal Styling</option>
                      <option value="Event Planning & Turnkey Directors">Event Planning & Turnkey Directors</option>
                      <option value="Entertainment & Artists">Entertainment & Artists</option>
                    </select>
                  </div>

                  {errorMsg && (
                    <div className="text-xs text-[#C9362B] bg-[#C9362B]/10 p-2.5 rounded-[8px] border border-[#C9362B]/20 text-center">
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-11 sm:h-12 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] text-white text-xs sm:text-sm font-semibold shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 min-h-[44px]"
                  >
                    {isLoading ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <span>Get 3 Free Events · Send OTP to Email</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}