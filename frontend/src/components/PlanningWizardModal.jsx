import React, { useState, useEffect } from 'react';
import {
  X,
  ArrowRight,
  ArrowLeft,
  Check,
  Calendar,
  Clock,
  MapPin,
  Users,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';
import EventLocationMapPicker from './EventLocationMapPicker';
import { apiFetch } from '../utils/api';

export default function PlanningWizardModal({
  isOpen,
  onClose,
  initialEventType = 'wedding',
  initialGuestCount = 150,
  initialServices = ['venue', 'decoration', 'catering', 'photography'],
  initialLocation = 'Bengaluru',
  initialBudget = 'Signature Production (Custom Quote)',
  initialVenuePreference = '',
  currentUser = null,
  onPlanningSubmitted,
  onOpenWorkspace,
}) {
  const [step, setStep] = useState(1);
  const [eventType, setEventType] = useState(initialEventType);
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('18:30');
  const [location, setLocation] = useState(initialLocation);
  const [placeName, setPlaceName] = useState('');
  const [mapAddress, setMapAddress] = useState('');
  const [latitude, setLatitude] = useState(12.9716);
  const [longitude, setLongitude] = useState(77.5946);
  const [hasPinnedMap, setHasPinnedMap] = useState(false);

  const [guestCount, setGuestCount] = useState(initialGuestCount);
  const [budgetRange, setBudgetRange] = useState(initialBudget);
  const [styleVibe, setStyleVibe] = useState('Botanical & Elegant');
  const [selectedServices, setSelectedServices] = useState(initialServices);
  const [venuePreference, setVenuePreference] = useState(initialVenuePreference || '');
  const [specialNotes, setSpecialNotes] = useState('');

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const [stepError, setStepError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setStepError('');
      setSubmittedData(null);
      setIsSubmitting(false);
      if (initialEventType) setEventType(initialEventType);
      if (initialGuestCount) setGuestCount(initialGuestCount);
      if (initialServices && initialServices.length > 0) setSelectedServices(initialServices);
      if (initialLocation) setLocation(initialLocation);
      if (initialBudget) setBudgetRange(initialBudget);
      if (initialVenuePreference) {
        setVenuePreference(initialVenuePreference);
        setPlaceName(initialVenuePreference);
      }

      if (currentUser) {
        if (currentUser.name) setContactName(currentUser.name);
        if (currentUser.email) setContactEmail(currentUser.email);
        if (currentUser.phone) setContactPhone(currentUser.phone);
      }
    }
  }, [
    isOpen,
    initialEventType,
    initialGuestCount,
    initialServices,
    initialLocation,
    initialBudget,
    initialVenuePreference,
    currentUser,
  ]);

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
      setSelectedServices(selectedServices.filter((s) => s !== slug));
    } else {
      setSelectedServices([...selectedServices, slug]);
    }
  };

  const handleMapLocationChange = ({ latitude: lat, longitude: lng, mapAddress: addr, suggestedPlace }) => {
    setLatitude(lat);
    setLongitude(lng);
    setMapAddress(addr);
    setHasPinnedMap(true);
    if (!placeName.trim() && suggestedPlace) {
      setPlaceName(suggestedPlace);
    }
    setStepError('');
  };

  const handleNextStep = (e) => {
    e?.preventDefault();
    setStepError('');
    if (step === 1) {
      if (!eventDate.trim()) {
        setStepError('Please select the exact event date.');
        return;
      }
      if (!eventTime.trim()) {
        setStepError('Please specify the exact event start time.');
        return;
      }
      if (!Number(guestCount) || Number(guestCount) < 1) {
        setStepError('Please enter the exact number of guests/members.');
        return;
      }
      if (!placeName.trim()) {
        setStepError('Please enter the exact place or venue name.');
        return;
      }
      if (!hasPinnedMap || !mapAddress.trim()) {
        setStepError('Please search or click on OpenStreetMap to pin the exact event location.');
        return;
      }
    }
    setStep((prev) => prev + 1);
  };

  const handlePrevStep = () => {
    setStepError('');
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStepError('');
    if (!contactName.trim() || !contactEmail.trim() || !contactPhone.trim()) {
      setStepError('Please verify your name, email, and phone number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiFetch('/api/planning-requests', {
        method: 'POST',
        body: JSON.stringify({
          event_type: eventType,
          event_date: eventDate,
          event_time: eventTime,
          place_name: placeName.trim(),
          map_address: mapAddress.trim(),
          latitude: Number(latitude),
          longitude: Number(longitude),
          location: location.trim() || placeName.trim(),
          guest_count: Number(guestCount),
          budget_range: budgetRange,
          style_vibe: styleVibe,
          services_needed: selectedServices,
          venue_preference: venuePreference.trim() || placeName.trim(),
          special_notes: specialNotes.trim(),
          contact_name: contactName.trim(),
          contact_email: contactEmail.trim(),
          contact_phone: contactPhone.trim(),
          estimated_total: 0,
        }),
      });

      const json = await response.json();
      if (response.ok && json.success) {
        const saved = json.data;
        setSubmittedData(saved);
        if (onPlanningSubmitted) {
          onPlanningSubmitted(saved);
        }
        setStep(4);
      } else {
        setStepError(json.detail || 'Failed to submit event request. Please check all fields.');
      }
    } catch (err) {
      console.error(err);
      setStepError('Network error while creating your event lead.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-3xl bg-white dark:bg-[#18110D] rounded-[20px] shadow-2xl border border-[#E2D5C5] dark:border-[#3A2C23] overflow-hidden transition-all my-6 max-h-[94vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E2D5C5] dark:border-[#3A2C23] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[8px] bg-[#D94204]/10 text-[#D94204] dark:text-[#FA5A0F] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#D94204] dark:text-[#FA5A0F] block">
                In-Platform Event Lead &amp; Map Disclosure
              </span>
              <h3 className="text-base font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                {step === 4
                  ? 'Lead Created · Live Negotiation Ready'
                  : `Step ${step} of 3: Disclose Event Essentials`}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-[#877568] hover:text-[#1C1410] dark:hover:text-white hover:bg-[#EAE0D2] dark:hover:bg-[#2C211B] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        {step < 4 && (
          <div className="w-full bg-[#E2D5C5] dark:bg-[#3A2C23] h-1 shrink-0">
            <div
              className="bg-[#D94204] h-1 transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        )}

        {/* Modal Body */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1">
          {/* STEP 1: Exact Date, Time, Members, Place & OpenStreetMap */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold font-display text-[#1C1410] dark:text-[#FBF5EC]">
                  Pin your exact event details &amp; location
                </h2>
                <p className="text-xs sm:text-sm text-[#57483E] dark:text-[#D4C4B4] mt-1">
                  Disclose exact date, time, member count, place name, and OpenStreetMap coordinates so our Production Desk can initiate your tailored quotation.
                </p>
              </div>

              {/* Event Type selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-2">
                  Event Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {eventTypesList.map((t) => (
                    <button
                      key={t.slug}
                      type="button"
                      onClick={() => setEventType(t.slug)}
                      className={`py-2 px-2.5 rounded-[9px] text-xs font-semibold text-center border transition-all ${
                        eventType === t.slug
                          ? 'bg-[#D94204] text-white border-[#D94204] shadow-sm'
                          : 'bg-[#F3EBE0] dark:bg-[#221914] text-[#1C1410] dark:text-[#FBF5EC] border-[#E2D5C5] dark:border-[#3A2C23] hover:border-[#D94204]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Exact Date, Exact Time, Exact Members */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1.5 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#D94204]" />
                    <span>Exact Event Date *</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1.5 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#D94204]" />
                    <span>Exact Event Time *</span>
                  </label>
                  <input
                    type="time"
                    required
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    className="w-full h-10 px-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1.5 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-[#D94204]" />
                    <span>Exact Members *</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="25000"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="w-full h-10 px-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                  />
                </div>
              </div>

              {/* Exact Place Name & City/Hub */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1.5">
                    Exact Place / Venue Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={placeName}
                    onChange={(e) => setPlaceName(e.target.value)}
                    placeholder="e.g. Palace Grounds Gate 3, Sadashivnagar"
                    className="w-full h-10 px-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1.5">
                    City / District (Karnataka)
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Bengaluru, Mysuru, Coorg..."
                    className="w-full h-10 px-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                  />
                </div>
              </div>

              {/* OpenStreetMap Interactive Picker */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#D94204]" />
                  <span>Pin Exact Event Location on OpenStreetMap *</span>
                </label>
                <EventLocationMapPicker
                  latitude={latitude}
                  longitude={longitude}
                  mapAddress={mapAddress}
                  placeName={placeName}
                  onLocationChange={handleMapLocationChange}
                  heightClass="h-52"
                />
              </div>

              {stepError && (
                <div className="text-xs text-[#C9362B] bg-[#C9362B]/10 p-2.5 rounded-[8px] border border-[#C9362B]/20">
                  {stepError}
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="h-11 px-7 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] text-white text-sm font-semibold transition-all flex items-center gap-2 shadow-sm"
                >
                  <span>Next: Choose Services</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Services & Production Scale */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold font-display text-[#1C1410] dark:text-[#FBF5EC]">
                  What production services do you need?
                </h2>
                <p className="text-sm text-[#57483E] dark:text-[#D4C4B4] mt-1">
                  Select your core services. You and our Admin can also propose add-ons live during quotation negotiation.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {serviceOptions.map((svc) => {
                  const isChecked = selectedServices.includes(svc.slug);
                  return (
                    <button
                      key={svc.slug}
                      type="button"
                      onClick={() => toggleService(svc.slug)}
                      className={`flex items-center gap-2.5 p-3 rounded-[10px] text-xs font-medium text-left border transition-all ${
                        isChecked
                          ? 'bg-[#D94204]/10 dark:bg-[#D94204]/20 border-[#D94204] text-[#D94204] dark:text-[#FBF5EC]'
                          : 'bg-[#F3EBE0] dark:bg-[#221914] border-[#E2D5C5] dark:border-[#3A2C23] text-[#57483E] dark:text-[#D4C4B4]'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                          isChecked ? 'bg-[#D94204] border-[#D94204] text-white' : 'border-[#877568]'
                        }`}
                      >
                        {isChecked && <Check className="w-3 h-3" />}
                      </div>
                      <span className="truncate">{svc.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1.5">
                    Production Scale
                  </label>
                  <select
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    className="w-full h-11 px-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC]"
                  >
                    <option value="Intimate Gathering (Custom Quote)">Intimate Gathering (Custom Quote)</option>
                    <option value="Boutique Celebration (Custom Quote)">Boutique Celebration (Custom Quote)</option>
                    <option value="Signature Production (Custom Quote)">Signature Production (Custom Quote)</option>
                    <option value="Grand Turnkey Scale (Custom Quote)">Grand Turnkey Scale (Custom Quote)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1.5">
                    Desired Aesthetic / Theme
                  </label>
                  <input
                    type="text"
                    value={styleVibe}
                    onChange={(e) => setStyleVibe(e.target.value)}
                    placeholder="e.g. Royal Heritage, Botanical Courtyard"
                    className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1.5">
                  Venue Notes / Specific Instructions (Optional)
                </label>
                <input
                  type="text"
                  value={venuePreference}
                  onChange={(e) => setVenuePreference(e.target.value)}
                  placeholder="e.g. Indoor glasshouse + open-air lawn stage"
                  className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC]"
                />
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="h-11 px-5 rounded-[10px] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm font-semibold text-[#57483E] dark:text-[#D4C4B4] hover:bg-[#EAE0D2] dark:hover:bg-[#2C211B] flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextStep}
                  className="h-11 px-7 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] text-white text-sm font-semibold transition-all flex items-center gap-2 shadow-sm"
                >
                  <span>Next: Confirm &amp; Open Quote Room</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Host Details & Submit */}
          {step === 3 && (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold font-display text-[#1C1410] dark:text-[#FBF5EC]">
                  Confirm your Host details
                </h2>
                <p className="text-sm text-[#57483E] dark:text-[#D4C4B4] mt-1">
                  Submitting opens your live WebSocket quotation &amp; negotiation channel directly with our Udhbhava Production Admin.
                </p>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                    Host Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57483E] dark:text-[#D4C4B4] mb-1">
                    Special Requirements (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={specialNotes}
                    onChange={(e) => setSpecialNotes(e.target.value)}
                    placeholder="Culinary details, stage dimensions, acoustic setup, or guest logistics..."
                    className="w-full p-3.5 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm text-[#1C1410] dark:text-[#FBF5EC]"
                  />
                </div>
              </div>

              {/* Exact Brief Summary */}
              <div className="p-4 rounded-[12px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs space-y-1.5">
                <div className="flex justify-between font-semibold text-[#1C1410] dark:text-[#FBF5EC]">
                  <span className="capitalize">{eventType.replace('-', ' ')} · {guestCount} Members</span>
                  <span>{eventDate} at {eventTime}</span>
                </div>
                <div className="text-[#57483E] dark:text-[#D4C4B4]">
                  <strong>Place:</strong> {placeName}
                </div>
                <div className="text-[#877568] dark:text-[#9E8B7C]">
                  <strong>Pinned OSM Address:</strong> {mapAddress} ({latitude.toFixed(4)}, {longitude.toFixed(4)})
                </div>
              </div>

              {stepError && (
                <div className="text-xs text-[#C9362B] bg-[#C9362B]/10 p-2.5 rounded-[8px] border border-[#C9362B]/20">
                  {stepError}
                </div>
              )}

              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="h-11 px-5 rounded-[10px] border border-[#E2D5C5] dark:border-[#3A2C23] text-sm font-semibold text-[#57483E] dark:text-[#D4C4B4] flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-11 px-7 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] disabled:opacity-50 text-white text-sm font-semibold transition-all flex items-center gap-2 shadow-md"
                >
                  <span>{isSubmitting ? 'Initiating Lead Room...' : 'Submit & Open Live Quote Room'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 4: Lead Created Confirmation */}
          {step === 4 && submittedData && (
            <div className="text-center py-6 space-y-5">
              <div className="w-16 h-16 rounded-full bg-[#22C55E]/10 text-[#22C55E] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#D94204] dark:text-[#FA5A0F]">
                  Live Lead Channel Active
                </span>
                <h2 className="text-2xl font-bold font-display text-[#1C1410] dark:text-[#FBF5EC] mt-1">
                  Your event lead is live with our Production Desk
                </h2>
                <p className="text-sm text-[#57483E] dark:text-[#D4C4B4] mt-1">
                  Reference: <span className="font-mono font-bold text-[#D94204] dark:text-[#FA5A0F]">{submittedData.reference_no}</span>
                </p>
              </div>

              <div className="max-w-md mx-auto p-4 rounded-[12px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#877568]">Date &amp; Time</span>
                  <span className="font-bold text-[#1C1410] dark:text-[#FBF5EC]">{submittedData.event_date} · {submittedData.event_time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#877568]">Members</span>
                  <span className="font-bold text-[#1C1410] dark:text-[#FBF5EC]">{submittedData.guest_count} guests</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#877568]">Place</span>
                  <span className="font-bold text-[#1C1410] dark:text-[#FBF5EC]">{submittedData.place_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#877568]">Stage</span>
                  <span className="font-bold text-[#22C55E] flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {submittedData.status}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onOpenWorkspace) onOpenWorkspace(submittedData.id);
                  }}
                  className="h-11 px-6 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] text-white text-sm font-semibold transition-all shadow-sm inline-flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Open Live Negotiation &amp; Chat Room</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="h-11 px-6 rounded-[10px] border border-[#E2D5C5] dark:border-[#3A2C23] bg-[#FFFDF9] dark:bg-[#221914] text-[#1C1410] dark:text-[#FBF5EC] text-sm font-semibold"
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
