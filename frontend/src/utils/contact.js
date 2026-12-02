export const OFFICE_CONTACT = {
  whatsappNumber: '918277530621',
  mapsUrl: 'https://maps.app.goo.gl/KVY5JjHTbHUQbHK48?g_st=aw',
  phones: [
    { display: '+91 82775 30621', raw: '8277530621', tel: 'tel:+918277530621' },
    { display: '+91 84548 81603', raw: '8454881603', tel: 'tel:+918454881603' }
  ],
  emails: [
    { display: 'krishnaudhbhava@gmail.com', mailto: 'mailto:krishnaudhbhava@gmail.com' },
    { display: 'Hethansh@kn', mailto: 'mailto:Hethansh@kn' }
  ]
};

/**
 * Builds a pre-filled WhatsApp quote redirect URL for the official office number (8277530621).
 */
export function buildQuoteWhatsAppUrl(details = {}) {
  const lines = [
    'Hello Udhbhava Event Production,',
    '',
    'I would like to request a quote for my upcoming event:'
  ];

  if (details.referenceNo) lines.push(`• Reference No: ${details.referenceNo}`);
  if (details.subject) lines.push(`• Inquiry For: ${details.subject}`);
  if (details.eventType) lines.push(`• Event Type: ${details.eventType}`);
  if (details.eventDate) lines.push(`• Preferred Date: ${details.eventDate}`);
  if (details.location) lines.push(`• Location / City: ${details.location}`);
  if (details.guestCount) lines.push(`• Estimated Guests: ${details.guestCount}`);
  if (details.productionTier) lines.push(`• Production Scale: ${details.productionTier}`);
  if (details.services && details.services.length > 0) {
    lines.push(`• Services Needed: ${details.services.join(', ')}`);
  }
  if (details.venuePreference) lines.push(`• Venue Preference: ${details.venuePreference}`);
  if (details.styleVibe) lines.push(`• Theme / Style: ${details.styleVibe}`);
  if (details.specialNotes) lines.push(`• Additional Notes: ${details.specialNotes}`);

  const hasContact = details.contactName || details.contactPhone || details.contactEmail;
  if (hasContact) {
    lines.push('');
    lines.push('Host Contact Details:');
    if (details.contactName) lines.push(`• Name: ${details.contactName}`);
    if (details.contactPhone) lines.push(`• Phone: ${details.contactPhone}`);
    if (details.contactEmail) lines.push(`• Email: ${details.contactEmail}`);
  }

  lines.push('');
  lines.push('Please share a tailored quotation and availability.');

  return `https://wa.me/${OFFICE_CONTACT.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function openWhatsAppQuote(details = {}) {
  const url = buildQuoteWhatsAppUrl(details);
  window.open(url, '_blank', 'noopener,noreferrer');
  return url;
}
