import React, { useState, useEffect } from 'react';
import { 
  X, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Calendar, 
  MapPin, 
  Users, 
  Sparkles, 
  CheckCircle2, 
  IndianRupee,
  ShieldCheck,
  Building2
} from 'lucide-react';

export default function PlanningWizardModal({ 
  isOpen, 
  onClose, 
  initialEventType = 'wedding',
  initialGuestCount = 150,
  initialServices = ['venue', 'decoration', 'catering', 'photography'],
  initialLocation = 'Bengaluru',
  initialBudget = '₹10,00,000 - ₹25,00,000',
  currentUser = null,
  onPlanningSubmitted
}) {
  const [step, setStep] = useState(1);
  const [eventType, setEventType] = useState(initialEventType);
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState(initialLocation);
  const [guestCount, setGuestCount] = useState(initialGuestCount);
  const [budgetRange, setBudgetRange] = useState(initialBudget);
  const [styleVibe, setStyleVibe] = useState('Botanical & Elegant');
  const [selectedServices, setSelectedServices] = useState(initialServices);
  const [venuePreference, setVenuePreference] = useState('');
  const [specialNotes, setSpecialNotes] = useState('');
  
  // Contact info
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSubmittedData(null);
      setIsSubmitting(false);
      if (initialEventType) setEventType(initialEventType);
      if (initialGuestCount) setGuestCount(initialGuestCount);
      if (initialServices && initialServices.length > 0) setSelectedServices(initialServices);
      if (initialLocation) setLocation(initialLocation);
      if (initialBudget) setBudgetRange(initialBudget);

      // Pre-fill from logged-in host if available, or keep guest fields empty
      if (currentUser) {
        if (currentUser.name) setContactName(currentUser.name);
        if (currentUser.email) setContactEmail(currentUser.email);
        if (currentUser.phone) setContactPhone(currentUser.phone);
      }
    }
  }, [isOpen, initialEventType, initialGuestCount, initialServices, initialLocation, initialBudget, currentUser]);

  if (!isOpen) return null;

  const eventTypesList = [
    { slug: 'wedding', label: 'Wedding' },
    { slug: 'birthday', label: 'Birthday' },
    { slug: 'corporate', label: 'Corporate Event' },
    { slug: 'engagement', label: 'Engagement' },
    { slug: 'reception', label: 'Reception' },
    { slug: 'conference', label: 'Conference' },
    { slug: 'party', label: 'Party & Soirée' },
    { slug: 'baby-shower', label: 'Baby Shower' },
    { slug: 'anniversary', label: 'Anniversary' },
    { slug: 'other', label: 'Bespoke Event' },
  ];

  const serviceOptions = [
    { slug: 'venue', label: 'Venue' },
    { slug: 'decoration', label: 'Floral & Decor' },
    { slug: 'catering', label: 'Catering' },
    { slug: 'photography', label: 'Photography' },
    { slug: 'videography', label: 'Cinematography' },
    { slug: 'music-dj', label: 'Music & DJ' },
    { slug: 'makeup-styling', label: 'Makeup & Styling' },
    { slug: 'mehendi', label: 'Mehendi Artist' },
    { slug: 'invitations', label: 'Invitations' },
    { slug: 'entertainment', label: 'Entertainment' },
    { slug: 'transportation', label: 'Transportation' },
    { slug: 'event-planning', label: 'Full Event Director' },
  ];

  const toggleService = (slug) => {
    if (selectedServices.includes(slug)) {
      setSelectedServices(selectedServices.filter(s => s !== slug));
    } else {
      setSelectedServices([...selectedServices, slug]);
    }
  };

  const handleNextStep = (e) => {
    e?.preventDefault();
    setStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    setStep(prev => Math.max(1, prev - 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactPhone) {
      alert("Please enter your name, email and phone number.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/planning-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_type: eventType,
          event_date: eventDate || 'Date Flexible',
          location: location,
          guest_count: Number(guestCount),
          budget_range: budgetRange,
          style_vibe: styleVibe,
          services_needed: selectedServices,
          venue_preference: venuePreference || 'Open to suggestions',
          special_notes: specialNotes,
          contact_name: contactName,
          contact_email: contactEmail,
          contact_phone: contactPhone,
          estimated_total: Number(guestCount) * 2500
        })
      });

      if (response.ok) {
        const json = await response.json();
        setSubmittedData(json.data);
        if (onPlanningSubmitted) {
          onPlanningSubmitted(json.data);
        }
        setStep(4); // Success step
      } else {
        alert("Failed to submit request. Please try again.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error while submitting.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#141118] rounded-[20px] shadow-2xl border border-[#E4E2DE] dark:border-[#302936] overflow-hidden transition-all my-8">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E4E2DE] dark:border-[#302936] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-[8px] bg-[#7C3AED]/10 text-[#7C3AED] dark:text-[#8B5CF6] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-[#7C3AED] dark:text-[#8B5CF6]">
                Event Planning Studio
              </span>
              <h3 className="text-base font-bold text-[#17151A] dark:text-[#FAF8FC]">
                {step === 4 ? "Plan Submitted Successfully" : `Step ${step} of 3: Customize Your Event`}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-[#85818A] hover:text-[#17151A] dark:hover:text-white hover:bg-[#F1F1EF] dark:hover:bg-[#211B28] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        {step < 4 && (
          <div className="w-full bg-[#E4E2DE] dark:bg-[#302936] h-1">
            <div 
              className="bg-[#7C3AED] h-1 transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 sm:p-8">

          {/* STEP 1: Tell us about your event */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold font-display text-[#17151A] dark:text-[#FAF8FC]">
                  Tell us about your event
                </h2>
                <p className="text-sm text-[#57545C] dark:text-[#C8C2CE] mt-1">
                  Start with the essentials so we can match the most fitting venues and specialists.
                </p>
              </div>

              {/* Event Type selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-2">
                  Event Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {eventTypesList.map((t) => (
                    <button
                      key={t.slug}
                      type="button"
                      onClick={() => setEventType(t.slug)}
                      className={`py-2.5 px-3 rounded-[10px] text-xs font-semibold text-center border transition-all ${
                        eventType === t.slug
                          ? 'bg-[#7C3AED] text-white border-[#7C3AED] shadow-sm'
                          : 'bg-[#FAFAF8] dark:bg-[#1A1620] text-[#17151A] dark:text-[#FAF8FC] border-[#E4E2DE] dark:border-[#302936] hover:border-[#7C3AED]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Event Date & Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-1.5">
                    Target Date or Month
                  </label>
                  <input
                    type="text"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    placeholder="e.g. Dec 2026 or 2026-12-18"
                    className="w-full h-11 px-3.5 rounded-[10px] bg-[#FAFAF8] dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] text-sm text-[#17151A] dark:text-[#FAF8FC] focus:border-[#7C3AED]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-1.5">
                    Location / City (Within India)
                  </label>
                  <input
                    type="text"
                    list="indian-cities-datalist"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Bengaluru, Mumbai, Jaipur, Goa..."
                    className="w-full h-11 px-3.5 rounded-[10px] bg-[#FAFAF8] dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] text-sm text-[#17151A] dark:text-[#FAF8FC] focus:border-[#7C3AED]"
                  />
                  <datalist id="indian-cities-datalist">
                    <option value="Bengaluru, Karnataka" />
                    <option value="Mumbai, Maharashtra" />
                    <option value="Delhi NCR (New Delhi, Gurugram, Noida)" />
                    <option value="Hyderabad, Telangana" />
                    <option value="Chennai, Tamil Nadu" />
                    <option value="Kolkata, West Bengal" />
                    <option value="Pune, Maharashtra" />
                    <option value="Jaipur, Rajasthan" />
                    <option value="Udaipur, Rajasthan" />
                    <option value="Goa (North & South Goa)" />
                    <option value="Ahmedabad, Gujarat" />
                    <option value="Surat, Gujarat" />
                    <option value="Vadodara, Gujarat" />
                    <option value="Kochi & Kumarakom, Kerala" />
                    <option value="Thiruvananthapuram, Kerala" />
                    <option value="Mysuru & Coorg, Karnataka" />
                    <option value="Mangaluru & Udupi, Karnataka" />
                    <option value="Coimbatore, Tamil Nadu" />
                    <option value="Madurai, Tamil Nadu" />
                    <option value="Visakhapatnam, Andhra Pradesh" />
                    <option value="Vijayawada, Andhra Pradesh" />
                    <option value="Tirupati, Andhra Pradesh" />
                    <option value="Puducherry (UT)" />
                    <option value="Chandigarh & Mohali" />
                    <option value="Amritsar, Punjab" />
                    <option value="Ludhiana & Jalandhar, Punjab" />
                    <option value="Lucknow, Uttar Pradesh" />
                    <option value="Varanasi & Prayagraj, Uttar Pradesh" />
                    <option value="Agra & Mathura, Uttar Pradesh" />
                    <option value="Kanpur, Uttar Pradesh" />
                    <option value="Dehradun & Mussoorie, Uttarakhand" />
                    <option value="Rishikesh & Haridwar, Uttarakhand" />
                    <option value="Nainital & Jim Corbett, Uttarakhand" />
                    <option value="Shimla & Kasauli, Himachal Pradesh" />
                    <option value="Manali & Dharamshala, Himachal Pradesh" />
                    <option value="Srinagar & Gulmarg, Jammu & Kashmir" />
                    <option value="Jammu, Jammu & Kashmir" />
                    <option value="Leh Ladakh (UT)" />
                    <option value="Jodhpur & Jaisalmer, Rajasthan" />
                    <option value="Nagpur, Maharashtra" />
                    <option value="Nashik & Shirdi, Maharashtra" />
                    <option value="Alibaug & Lonavala, Maharashtra" />
                    <option value="Bhubaneswar & Puri, Odisha" />
                    <option value="Patna & Gaya, Bihar" />
                    <option value="Ranchi & Jamshedpur, Jharkhand" />
                    <option value="Guwahati & Kaziranga, Assam" />
                    <option value="Shillong, Meghalaya" />
                    <option value="Gangtok, Sikkim" />
                    <option value="Siliguri & Darjeeling, West Bengal" />
                    <option value="Indore & Ujjain, Madhya Pradesh" />
                    <option value="Bhopal, Madhya Pradesh" />
                    <option value="Gwalior & Jabalpur, Madhya Pradesh" />
                    <option value="Raipur & Bilaspur, Chhattisgarh" />
                  </datalist>
                </div>
              </div>

              {/* Guest Count & Budget Range */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-1.5">
                    Estimated Guests ({guestCount})
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="5000"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-[10px] bg-[#FAFAF8] dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] text-sm text-[#17151A] dark:text-[#FAF8FC] focus:border-[#7C3AED]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-1.5">
                    Estimated Budget Range
                  </label>
                  <select
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    className="w-full h-11 px-3 rounded-[10px] bg-[#FAFAF8] dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] text-sm text-[#17151A] dark:text-[#FAF8FC] focus:border-[#7C3AED]"
                  >
                    <option value="Under ₹2,00,000">Under ₹2,00,000</option>
                    <option value="₹2,00,000 - ₹5,00,000">₹2,00,000 - ₹5,00,000</option>
                    <option value="₹5,00,000 - ₹15,00,000">₹5,00,000 - ₹15,00,000</option>
                    <option value="₹15,00,000 - ₹30,00,000">₹15,00,000 - ₹30,00,000</option>
                    <option value="₹30,00,000+">₹30,00,000+ (Luxury Grand)</option>
                  </select>
                </div>
              </div>

              {/* Style / Vibe */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-1.5">
                  Desired Aesthetic / Theme
                </label>
                <input
                  type="text"
                  value={styleVibe}
                  onChange={(e) => setStyleVibe(e.target.value)}
                  placeholder="e.g. Royal Heritage, Minimalist Botanical, Sunset Rooftop Lounge"
                  className="w-full h-11 px-3.5 rounded-[10px] bg-[#FAFAF8] dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] text-sm text-[#17151A] dark:text-[#FAF8FC] focus:border-[#7C3AED]"
                />
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="h-11 px-7 rounded-[10px] bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-semibold transition-all flex items-center gap-2 shadow-sm"
                >
                  <span>Next: Choose Services</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: What do you need? */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold font-display text-[#17151A] dark:text-[#FAF8FC]">
                  What do you need?
                </h2>
                <p className="text-sm text-[#57545C] dark:text-[#C8C2CE] mt-1">
                  Select the specific services required for your {eventType}. You can adjust these anytime.
                </p>
              </div>

              {/* Multi-select checklist */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {serviceOptions.map((svc) => {
                  const isChecked = selectedServices.includes(svc.slug);
                  return (
                    <button
                      key={svc.slug}
                      type="button"
                      onClick={() => toggleService(svc.slug)}
                      className={`flex items-center gap-2.5 p-3 rounded-[10px] text-xs font-medium text-left border transition-all ${
                        isChecked
                          ? 'bg-[#7C3AED]/10 dark:bg-[#7C3AED]/20 border-[#7C3AED] text-[#7C3AED] dark:text-[#FAF8FC]'
                          : 'bg-[#FAFAF8] dark:bg-[#1A1620] border-[#E4E2DE] dark:border-[#302936] text-[#57545C] dark:text-[#C8C2CE]'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                        isChecked ? 'bg-[#7C3AED] border-[#7C3AED] text-white' : 'border-[#85818A]'
                      }`}>
                        {isChecked && <Check className="w-3 h-3" />}
                      </div>
                      <span className="truncate">{svc.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Venue specific preference */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-1.5">
                  Specific Venue Preference (Optional)
                </label>
                <input
                  type="text"
                  value={venuePreference}
                  onChange={(e) => setVenuePreference(e.target.value)}
                  placeholder="e.g. The Grand Pavilion, Heritage Palace Grounds, or Open Lawn"
                  className="w-full h-11 px-3.5 rounded-[10px] bg-[#FAFAF8] dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] text-sm text-[#17151A] dark:text-[#FAF8FC] focus:border-[#7C3AED]"
                />
              </div>

              {/* Navigation buttons */}
              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="h-11 px-5 rounded-[10px] border border-[#E4E2DE] dark:border-[#302936] text-sm font-semibold text-[#57545C] dark:text-[#C8C2CE] hover:bg-[#F1F1EF] dark:hover:bg-[#211B28] flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextStep}
                  className="h-11 px-7 rounded-[10px] bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-semibold transition-all flex items-center gap-2 shadow-sm"
                >
                  <span>Next: Contact Details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Contact & Submit */}
          {step === 3 && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold font-display text-[#17151A] dark:text-[#FAF8FC]">
                  Where should we send your plan?
                </h2>
                <p className="text-sm text-[#57545C] dark:text-[#C8C2CE] mt-1">
                  Our concierge will compile customized availability, portfolios, and cost estimates.
                </p>
              </div>

              {/* Frictionless Guest vs Logged In Status Banner */}
              {currentUser ? (
                <div className="p-3 rounded-[10px] bg-[#22C55E]/10 border border-[#22C55E]/20 flex items-center justify-between text-xs text-[#22C55E] font-medium">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Host Account Linked: <strong>{currentUser.name}</strong></span>
                  </span>
                  <span className="text-[10px] font-mono">#{currentUser.id}</span>
                </div>
              ) : (
                <div className="p-3 rounded-[10px] bg-[#7C3AED]/10 border border-[#7C3AED]/20 flex items-center gap-2 text-xs text-[#7C3AED] dark:text-[#8B5CF6] font-medium">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>No login required · We'll send your customized event proposal directly to your contact below.</span>
                </div>
              )}

              {/* Contact Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="e.g. Priya Venkatesh"
                    className="w-full h-11 px-3.5 rounded-[10px] bg-[#FAFAF8] dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] text-sm text-[#17151A] dark:text-[#FAF8FC] focus:border-[#7C3AED]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="e.g. priya@example.com"
                      className="w-full h-11 px-3.5 rounded-[10px] bg-[#FAFAF8] dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] text-sm text-[#17151A] dark:text-[#FAF8FC] focus:border-[#7C3AED]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full h-11 px-3.5 rounded-[10px] bg-[#FAFAF8] dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] text-sm text-[#17151A] dark:text-[#FAF8FC] focus:border-[#7C3AED]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57545C] dark:text-[#C8C2CE] mb-1.5">
                    Special Vision or Specific Requirements (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={specialNotes}
                    onChange={(e) => setSpecialNotes(e.target.value)}
                    placeholder="Tell us about specific culinary preferences, music genres, special guest arrangements, etc."
                    className="w-full p-3.5 rounded-[10px] bg-[#FAFAF8] dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] text-sm text-[#17151A] dark:text-[#FAF8FC] focus:border-[#7C3AED]"
                  />
                </div>
              </div>

              {/* Summary Pill Box */}
              <div className="p-4 rounded-[12px] bg-[#FAFAF8] dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] text-xs space-y-1">
                <div className="flex justify-between font-semibold text-[#17151A] dark:text-[#FAF8FC]">
                  <span>Category: {eventType.toUpperCase()}</span>
                  <span>{guestCount} Guests · {location}</span>
                </div>
                <div className="text-[#85818A] dark:text-[#96909C]">
                  {selectedServices.length} Services Selected: {selectedServices.join(', ')}
                </div>
              </div>

              {/* Navigation buttons */}
              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="h-11 px-5 rounded-[10px] border border-[#E4E2DE] dark:border-[#302936] text-sm font-semibold text-[#57545C] dark:text-[#C8C2CE] hover:bg-[#F1F1EF] dark:hover:bg-[#211B28] flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-11 px-8 rounded-[10px] bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-50 text-white text-sm font-semibold transition-all flex items-center gap-2 shadow-md"
                >
                  <span>{isSubmitting ? "Submitting..." : "Submit Planning Request"}</span>
                  <Check className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 4: Confirmation Screen */}
          {step === 4 && submittedData && (
            <div className="text-center py-6 space-y-6">
              <div className="w-16 h-16 rounded-full bg-[#22C55E]/10 text-[#22C55E] flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#7C3AED] dark:text-[#8B5CF6]">
                  Planning Request Received
                </span>
                <h2 className="text-2xl font-bold font-display text-[#17151A] dark:text-[#FAF8FC] mt-1">
                  We're putting your celebration together!
                </h2>
                <p className="text-sm text-[#57545C] dark:text-[#C8C2CE] mt-2 max-w-md mx-auto">
                  Reference No: <span className="font-mono font-bold text-[#7C3AED] dark:text-[#8B5CF6]">{submittedData.reference_no}</span>
                </p>
              </div>

              {/* Overview Details Box */}
              <div className="max-w-md mx-auto p-4 rounded-[12px] bg-[#FAFAF8] dark:bg-[#1A1620] border border-[#E4E2DE] dark:border-[#302936] text-left text-xs space-y-2">
                <div className="flex justify-between border-b border-[#E4E2DE] dark:border-[#302936] pb-2">
                  <span className="text-[#85818A]">Event</span>
                  <span className="font-bold text-[#17151A] dark:text-[#FAF8FC] capitalize">{submittedData.event_type}</span>
                </div>
                <div className="flex justify-between border-b border-[#E4E2DE] dark:border-[#302936] pb-2">
                  <span className="text-[#85818A]">Guest Count</span>
                  <span className="font-bold text-[#17151A] dark:text-[#FAF8FC]">{submittedData.guest_count} attendees</span>
                </div>
                <div className="flex justify-between border-b border-[#E4E2DE] dark:border-[#302936] pb-2">
                  <span className="text-[#85818A]">Services Requested</span>
                  <span className="font-bold text-[#17151A] dark:text-[#FAF8FC]">{submittedData.services_needed.length} categories</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-[#85818A]">Status</span>
                  <span className="font-bold text-[#22C55E] flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {submittedData.status}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-11 px-6 rounded-[10px] bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-semibold transition-all shadow-sm"
                >
                  Return to Homepage
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
