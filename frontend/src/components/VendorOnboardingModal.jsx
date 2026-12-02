import React, { useState } from 'react';
import { X, BriefcaseBusiness, Check, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function VendorOnboardingModal({ isOpen, onClose }) {
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('venues');
  const [city, setCity] = useState('Bengaluru');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [experienceYears, setExperienceYears] = useState(5);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/vendor-applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business_name: businessName,
          category,
          city,
          contact_person: contactPerson,
          email,
          phone,
          portfolio_url: portfolioUrl,
          experience_years: Number(experienceYears),
          description
        })
      });
      if (res.ok) {
        setSuccess(true);
      }
    } catch (err) {
      console.error(err);
      alert("Error submitting vendor application");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-xl bg-white dark:bg-[#18110D] rounded-[20px] shadow-2xl border border-[#E2D5C5] dark:border-[#3A2C23] overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-[#E2D5C5] dark:border-[#3A2C23] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[8px] bg-[#C78A2B]/10 text-[#C78A2B] flex items-center justify-center">
              <BriefcaseBusiness className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-display text-[#1C1410] dark:text-[#FBF5EC]">
                List Your Event Services
              </h3>
              <p className="text-xs text-[#877568] dark:text-[#9E8B7C]">
                Join Udhbhava’s curated partner network for high-value events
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

        {/* Content */}
        <div className="p-6 sm:p-8">
          {success ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#22C55E]/10 text-[#22C55E] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-bold font-display text-[#1C1410] dark:text-[#FBF5EC]">
                Application Submitted!
              </h4>
              <p className="text-xs text-[#57483E] dark:text-[#D4C4B4] max-w-sm mx-auto">
                Our curation team reviews portfolio standards within 48 hours. We look forward to collaborating!
              </p>
              <button
                onClick={onClose}
                className="mt-4 px-6 py-2.5 rounded-[10px] bg-[#D94204] text-white text-xs font-semibold"
              >
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                    Business / Studio Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Celestial Floral Artisans"
                    className="w-full h-10 px-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                    Service Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204]"
                  >
                    <option value="venues">Venue Owner / Manager</option>
                    <option value="decoration">Decor & Floral Design</option>
                    <option value="catering">Catering & Hospitality</option>
                    <option value="photography">Photography & Cinematography</option>
                    <option value="music-dj">DJ & Acoustic Music</option>
                    <option value="entertainment">Live Entertainment & Emcee</option>
                    <option value="event-planning">Full Event Management</option>
                    <option value="makeup-styling">Makeup & Styling</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                    Contact Person Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    placeholder="e.g. Rohan Mehta"
                    className="w-full h-10 px-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                    Primary City *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Bengaluru"
                    className="w-full h-10 px-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="studio@example.com"
                    className="w-full h-10 px-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 00000"
                    className="w-full h-10 px-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                  Portfolio / Website / Instagram Link
                </label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://instagram.com/yourhandle"
                  className="w-full h-10 px-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                  Tell us about your services & past events
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summary of experience, team size, equipment, notable past weddings/events..."
                  className="w-full p-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204]"
                />
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] disabled:opacity-50 text-white text-xs font-semibold shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <span>{loading ? "Submitting Application..." : "Submit Partner Application"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}
