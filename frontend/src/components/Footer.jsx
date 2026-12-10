import React from 'react';
import { ArrowUp, MapPin, ArrowUpRight, Phone, Mail } from 'lucide-react';
import { OFFICE_CONTACT } from '../utils/contact';

const InstagramIcon = () => (
  <svg className="w-4 h-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
  </svg>
);

const FacebookIcon = () => (
  <svg className="w-4 h-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
  </svg>
);

const LinkedinIcon = () => (
  <svg className="w-4 h-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
    <rect width="4" height="12" x="2" y="9"/>
    <circle cx="4" cy="4" r="2"/>
  </svg>
);

const YoutubeIcon = () => (
  <svg className="w-4 h-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/>
    <polygon points="10 15 15 12 10 9 10 15"/>
  </svg>
);

export default function Footer({ onSelectEventType }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="office-location" className="bg-[#110C09] text-[#D4C4B4] border-t border-[#3A2C23] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 sm:pb-12">

        {/* Systematic Architectural Office Contact & Location Hub */}
        <div className="relative overflow-hidden rounded-[14px] bg-[#18110D] border border-[#3A2C23] p-5 sm:p-7 mb-14">
          {/* Subtle Architectural Blueprint Grid */}
          <svg
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 w-full h-full opacity-[0.12]"
          >
            <defs>
              <pattern id="office-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#877568" strokeWidth="0.6" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#office-grid)" />
          </svg>

          <div className="relative z-10">
            {/* Hub Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-6 border-b border-[#3A2C23]">
              <div>
                <div className="flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#E4B35A]">
                  <span className="w-6 h-[1.5px] bg-[#FA5A0F]" />
                  <span>Production Office &amp; Direct Desk</span>
                </div>
                <h3 className="font-display text-2xl sm:text-[30px] font-semibold text-[#FBF5EC] leading-snug mt-1">
                  Connect with Udhbhava Event Production
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#9E8B7C] max-w-md md:text-right">
                Full-scale event production services across all of Karnataka. Reach our office directly by phone, email, or visit in person.
              </p>
            </div>

            {/* 3-Column Systematic Grid — Phone Numbers, Emails, Office Location (Zero Overlap) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">

              {/* 1. In-Platform Concierge Desk (Zero off-platform WhatsApp disclosure) */}
              <div className="p-4 sm:p-5 rounded-[10px] bg-[#110C09]/80 border border-[#3A2C23] flex flex-col justify-between gap-3 min-w-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-[7px] bg-[#D94204]/15 border border-[#D94204]/30 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-[#FA5A0F]" />
                  </div>
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#E4B35A]">
                    In-Platform Concierge Desk
                  </span>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs text-[#D4C4B4] leading-relaxed">
                    Request quotes, start inbuilt audio/video calls, record audio notes, or request a callback directly inside your Udhbhava Event Workspace.
                  </p>
                  <span className="block text-[11px] font-semibold text-[#FA5A0F]">
                    Verified Quotes &amp; OTP Invoices Inside Platform
                  </span>
                </div>
              </div>

              {/* 2. Office Emails */}
              <div className="p-4 sm:p-5 rounded-[10px] bg-[#110C09]/80 border border-[#3A2C23] flex flex-col justify-between gap-3 min-w-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-[7px] bg-[#D94204]/15 border border-[#D94204]/30 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-[#FA5A0F]" />
                  </div>
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#E4B35A]">
                    Office Email
                  </span>
                </div>

                <div className="space-y-2 min-w-0">
                  {OFFICE_CONTACT.emails.map((email) => (
                    <a
                      key={email.display}
                      href={email.mailto}
                      className="block text-sm font-medium text-[#FBF5EC] hover:text-[#FA5A0F] transition-colors break-all"
                    >
                      {email.display}
                    </a>
                  ))}
                </div>
              </div>

              {/* 3. Office Location */}
              <div className="p-4 sm:p-5 rounded-[10px] bg-[#110C09]/80 border border-[#3A2C23] flex flex-col justify-between gap-3 min-w-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-[7px] bg-[#D94204]/15 border border-[#D94204]/30 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-[#FA5A0F]" />
                  </div>
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#E4B35A]">
                    Office Location
                  </span>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs text-[#9E8B7C] leading-relaxed">
                    Meet our production directors in person to plan stages, pavilions &amp; event logistics.
                  </p>
                  <a
                    href={OFFICE_CONTACT.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-10 px-4 rounded-[8px] bg-[#D94204] hover:bg-[#FA5A0F] text-white text-xs font-semibold uppercase tracking-wider transition-all inline-flex items-center justify-center gap-1.5 group"
                  >
                    <span>Open in Google Maps</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </div>

            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 lg:gap-12 mb-16">

          {/* Brand Info Column — Full Official Udhbhava Event Production Logo */}
          <div className="col-span-2 space-y-5">
            <a href="#" aria-label="Udhbhava Event Production" className="inline-block">
              <img
                src="/brand/udhbhava-logo.png"
                alt="Udhbhava Event Production Logo"
                className="h-28 sm:h-32 w-auto object-contain"
              />
            </a>

            <p className="text-sm text-[#9E8B7C] max-w-sm leading-relaxed">
              Plan the occasion. We orchestrate the architecture, cuisine, florals, and production under one roof.
            </p>

            <div className="flex items-center gap-3 pt-1">
              <a href="#" className="w-9 h-9 rounded-[8px] bg-[#18110D] hover:bg-[#D94204] hover:text-white text-[#D4C4B4] flex items-center justify-center transition-colors border border-[#3A2C23] hover:border-[#D94204]" aria-label="Instagram">
                <InstagramIcon />
              </a>
              <a href="#" className="w-9 h-9 rounded-[8px] bg-[#18110D] hover:bg-[#D94204] hover:text-white text-[#D4C4B4] flex items-center justify-center transition-colors border border-[#3A2C23] hover:border-[#D94204]" aria-label="Facebook">
                <FacebookIcon />
              </a>
              <a href="#" className="w-9 h-9 rounded-[8px] bg-[#18110D] hover:bg-[#D94204] hover:text-white text-[#D4C4B4] flex items-center justify-center transition-colors border border-[#3A2C23] hover:border-[#D94204]" aria-label="LinkedIn">
                <LinkedinIcon />
              </a>
              <a href="#" className="w-9 h-9 rounded-[8px] bg-[#18110D] hover:bg-[#D94204] hover:text-white text-[#D4C4B4] flex items-center justify-center transition-colors border border-[#3A2C23] hover:border-[#D94204]" aria-label="YouTube">
                <YoutubeIcon />
              </a>
            </div>
          </div>

          {/* Event Types */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FA5A0F] mb-5">
              Celebrations
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => onSelectEventType('wedding')} className="hover:text-[#FBF5EC] transition-colors">
                  Weddings
                </button>
              </li>
              <li>
                <button onClick={() => onSelectEventType('birthday')} className="hover:text-[#FBF5EC] transition-colors">
                  Birthdays
                </button>
              </li>
              <li>
                <button onClick={() => onSelectEventType('engagement')} className="hover:text-[#FBF5EC] transition-colors">
                  Engagements
                </button>
              </li>
              <li>
                <button onClick={() => onSelectEventType('corporate')} className="hover:text-[#FBF5EC] transition-colors">
                  Corporate Events
                </button>
              </li>
              <li>
                <button onClick={() => onSelectEventType('party')} className="hover:text-[#FBF5EC] transition-colors">
                  Parties &amp; Soirées
                </button>
              </li>
              <li>
                <button onClick={() => onSelectEventType('conference')} className="hover:text-[#FBF5EC] transition-colors">
                  Conferences
                </button>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FA5A0F] mb-5">
              Production
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#services" className="hover:text-[#FBF5EC] transition-colors">Venues &amp; Estates</a></li>
              <li><a href="#services" className="hover:text-[#FBF5EC] transition-colors">Culinary &amp; Catering</a></li>
              <li><a href="#services" className="hover:text-[#FBF5EC] transition-colors">Photography &amp; Film</a></li>
              <li><a href="#services" className="hover:text-[#FBF5EC] transition-colors">Decor &amp; Florals</a></li>
              <li><a href="#services" className="hover:text-[#FBF5EC] transition-colors">Sound &amp; Stage</a></li>
              <li><a href="#services" className="hover:text-[#FBF5EC] transition-colors">Full Direction</a></li>
            </ul>
          </div>

          {/* Company & Legal */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FA5A0F] mb-5">
              Atelier
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#" className="hover:text-[#FBF5EC] transition-colors">About Udhbhava</a></li>
              <li>
                <a
                  href={OFFICE_CONTACT.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FA5A0F] transition-colors inline-flex items-center gap-1"
                >
                  <span>Visit Our Office</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
              <li><a href="#office-location" className="hover:text-[#FBF5EC] transition-colors">Contact Office</a></li>
              <li><a href="#" className="hover:text-[#FBF5EC] transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-[#FBF5EC] transition-colors">Terms of Service</a></li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[#3A2C23] flex flex-col sm:flex-row items-center justify-between text-xs text-[#9E8B7C] gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
            <p>© 2026 Udhbhava Event Production. All rights reserved.</p>
            <span className="hidden sm:inline text-[#3A2C23]">|</span>
            <p className="text-[11px] text-[#9E8B7C]">
              Powered by{' '}
              <a
                href="https://www.matricanetworks.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#D4C4B4] hover:text-[#FA5A0F] underline underline-offset-2 decoration-[#3A2C23] hover:decoration-[#FA5A0F] transition-colors"
              >
                MatricaNetworks
              </a>
            </p>
          </div>
          <div className="flex items-center gap-6">
            <span className="text-center sm:text-right">Event Production Services Across All of Karnataka · Bengaluru · Mysuru · Mangaluru · Hubballi · Coorg · Udupi</span>
            <button
              onClick={scrollToTop}
              className="p-2.5 rounded-full bg-[#18110D] hover:bg-[#D94204] text-[#FBF5EC] border border-[#3A2C23] hover:border-[#D94204] transition-colors shrink-0"
              aria-label="Back to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
}
