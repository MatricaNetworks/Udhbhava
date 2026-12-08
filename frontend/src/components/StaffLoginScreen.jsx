import React, { useState } from 'react';
import { Lock, Mail, ArrowRight, RefreshCw, ShieldCheck, ArrowLeft } from 'lucide-react';
import { saveAuthSession } from '../utils/api';

export default function StaffLoginScreen({ portalMode = 'admin', onLoginSuccess, onBackToSite }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isOversight = portalMode === 'oversight';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/staff-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.token) {
        saveAuthSession(data.token, data.user);
        onLoginSuccess(data.user, data.token);
      } else {
        setError(data.detail || 'Invalid credentials.');
      }
    } catch {
      setError('Unable to reach server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#110C09] text-[#FBF5EC] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-[#18110D] rounded-[22px] border border-[#3A2C23] shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src="/brand/udhbhava-mark.png" alt="Udhbhava" className="h-9 w-auto object-contain" />
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FA5A0F] block">
                {isOversight ? 'Executive Oversight' : 'Udhbhava Operations'}
              </span>
              <h1 className="text-xl font-bold font-display text-[#FBF5EC]">
                {isOversight ? 'Oversight Console Sign In' : 'Operations Desk Sign In'}
              </h1>
            </div>
          </div>
        </div>

        <p className="text-xs text-[#9E8B7C] leading-relaxed">
          {isOversight
            ? 'Read-only executive monitoring for client contact verification, negotiation oversight, and finalized invoices.'
            : 'Sign in with your Operations Desk credentials to manage event leads, live negotiations, add-ons, and custom quotations.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#D4C4B4] mb-1.5">
              Staff Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#9E8B7C] absolute left-3 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isOversight ? 'oversight@udhbhava.com' : 'admin@udhbhava.com'}
                className="w-full h-11 pl-9 pr-3 rounded-[10px] bg-[#221914] border border-[#3A2C23] text-sm text-[#FBF5EC] focus:border-[#FA5A0F] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#D4C4B4] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#9E8B7C] absolute left-3 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full h-11 pl-9 pr-3 rounded-[10px] bg-[#221914] border border-[#3A2C23] text-sm text-[#FBF5EC] focus:border-[#FA5A0F] outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="text-xs text-[#F87171] bg-[#C9362B]/15 p-2.5 rounded-[8px] border border-[#C9362B]/30 text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-[10px] bg-[#D94204] hover:bg-[#FA5A0F] text-white text-sm font-semibold shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-2 border-t border-[#3A2C23] flex justify-between items-center text-xs text-[#9E8B7C]">
          <button
            type="button"
            onClick={onBackToSite}
            className="flex items-center gap-1.5 hover:text-[#FBF5EC] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Client Portal</span>
          </button>
        </div>
      </div>
    </div>
  );
}
