export function getStoredToken() {
  return localStorage.getItem('udhbhava_token') || '';
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem('udhbhava_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAuthSession(token, user) {
  if (token) localStorage.setItem('udhbhava_token', token);
  if (user) localStorage.setItem('udhbhava_user', JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem('udhbhava_token');
  localStorage.removeItem('udhbhava_user');
}

export async function apiFetch(url, options = {}) {
  const token = getStoredToken();
  const headers = {
    ...(options.headers || {}),
  };
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (options.body && typeof options.body === 'string' && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  return fetch(url, {
    ...options,
    headers,
  });
}

export function buildWsUrl(path) {
  const token = getStoredToken();
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const sep = path.includes('?') ? '&' : '?';
  return `${proto}//${window.location.host}${path}${sep}token=${encodeURIComponent(token)}`;
}

export const STAGE_LABELS = {
  NEW_LEAD: 'New Lead',
  IN_NEGOTIATION: 'In Negotiation',
  QUOTE_SENT: 'Quotation Sent',
  FINAL_AGREED: 'Final Quote Agreed',
  TERMS_ACCEPTED: 'Terms Accepted',
  OTP_SENT: 'OTP Verification Pending',
  INVOICE_GENERATED: 'Invoice Generated',
};

export function formatINR(value) {
  const n = Number(value || 0);
  return `₹${n.toLocaleString('en-IN')}`;
}
