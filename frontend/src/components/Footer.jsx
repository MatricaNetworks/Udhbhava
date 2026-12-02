import React from 'react';
import { Sparkles, ArrowUp } from 'lucide-react';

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
    <footer className="bg-[#141118] text-[#C8C2CE] border-t border-[#302936] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 lg:gap-12 mb-16">
          
          {/* Brand Info Column */}
          <div className="col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-[8px] bg-gradient-to-br from-[#7C3AED] to-[#6D28D9] flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-2xl font-bold font-display tracking-tight text-white">
                Udhbhava
              </span>
            </div>

            <p className="text-sm text-[#96909C] max-w-sm leading-relaxed">
              Plan the event. We'll help with the rest. Everything your event needs, in one place.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <a href="#" className="w-9 h-9 rounded-[8px] bg-[#1A1620] hover:bg-[#7C3AED] hover:text-white text-[#C8C2CE] flex items-center justify-center transition-colors border border-[#302936]" aria-label="Instagram">
                <InstagramIcon />
              </a>
              <a href="#" className="w-9 h-9 rounded-[8px] bg-[#1A1620] hover:bg-[#7C3AED] hover:text-white text-[#C8C2CE] flex items-center justify-center transition-colors border border-[#302936]" aria-label="Facebook">
                <FacebookIcon />
              </a>
              <a href="#" className="w-9 h-9 rounded-[8px] bg-[#1A1620] hover:bg-[#7C3AED] hover:text-white text-[#C8C2CE] flex items-center justify-center transition-colors border border-[#302936]" aria-label="LinkedIn">
                <LinkedinIcon />
              </a>
              <a href="#" className="w-9 h-9 rounded-[8px] bg-[#1A1620] hover:bg-[#7C3AED] hover:text-white text-[#C8C2CE] flex items-center justify-center transition-colors border border-[#302936]" aria-label="YouTube">
                <YoutubeIcon />
              </a>
            </div>
          </div>

          {/* Event Types */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              EVENT TYPES
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => onSelectEventType('wedding')} className="hover:text-white transition-colors">
                  Weddings
                </button>
              </li>
              <li>
                <button onClick={() => onSelectEventType('birthday')} className="hover:text-white transition-colors">
                  Birthdays
                </button>
              </li>
              <li>
                <button onClick={() => onSelectEventType('engagement')} className="hover:text-white transition-colors">
                  Engagements
                </button>
              </li>
              <li>
                <button onClick={() => onSelectEventType('corporate')} className="hover:text-white transition-colors">
                  Corporate Events
                </button>
              </li>
              <li>
                <button onClick={() => onSelectEventType('party')} className="hover:text-white transition-colors">
                  Parties & Soirées
                </button>
              </li>
              <li>
                <button onClick={() => onSelectEventType('conference')} className="hover:text-white transition-colors">
                  Conferences
                </button>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              SERVICES
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#services" className="hover:text-white transition-colors">Venues</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">Catering</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">Photography</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">Decor & Floral</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">Entertainment</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">Event Planning</a></li>
            </ul>
          </div>

          {/* Company & Legal */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              COMPANY & LEGAL
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">About Udhbhava</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact Concierge</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Cancellation Policy</a></li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[#302936] flex flex-col sm:flex-row items-center justify-between text-xs text-[#96909C] gap-4">
          <p>© 2027 Udhbhava Technologies. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Pan-India Coverage · Bengaluru · Mumbai · Delhi NCR · Jaipur · Udaipur · Goa · Hyderabad · Chennai · Kochi · Kolkata · Pune</span>
            <button
              onClick={scrollToTop}
              className="p-2 rounded-full bg-[#1A1620] hover:bg-[#302936] text-white transition-colors"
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
