const LOG_STORAGE_KEY = 'shoeszon_activity_logs';
const MAX_STORED_LOGS = 150;

const PII_KEYS = new Set([
  'email',
  'password',
  'address',
  'fullname',
  'postalcode',
  'city',
  'country',
  'token',
  'shippingaddress',
]);

function sanitizeDetails(details) {
  if (!details || typeof details !== 'object') return {};
  const clean = {};
  for (const [key, value] of Object.entries(details)) {
    if (PII_KEYS.has(key.toLowerCase())) continue;
    clean[key] = value;
  }
  return clean;
}

const LEVEL_STYLES = {
  error: { bg: '#dc2626', text: '#ffffff', labelColor: '#dc2626' },
  success: { bg: '#16a34a', text: '#ffffff', labelColor: '#16a34a' },
  warn: { bg: '#d97706', text: '#ffffff', labelColor: '#d97706' },
  nav: { bg: '#2563eb', text: '#ffffff', labelColor: '#2563eb' },
  carousel: { bg: '#7c3aed', text: '#ffffff', labelColor: '#7c3aed' },
  info: { bg: '#0891b2', text: '#ffffff', labelColor: '#0891b2' },
};

function resolveLogLevel(category, action, explicitLevel) {
  if (explicitLevel && LEVEL_STYLES[explicitLevel]) return explicitLevel;

  const text = `${category} ${action}`.toLowerCase();
  if (
    text.includes('fail') ||
    text.includes('error') ||
    text.includes('unable')
  ) {
    return 'error';
  }
  if (
    text.includes('added') ||
    text.includes('placed') ||
    text.includes('success') ||
    text.includes('created') ||
    text.includes('signed in')
  ) {
    return 'success';
  }
  if (
    text.includes('removed') ||
    text.includes('cleared') ||
    text.includes('signed out') ||
    text.includes('collapsed')
  ) {
    return 'warn';
  }
  if (category === 'NAV') return 'nav';
  if (category === 'CAROUSEL') return 'carousel';
  return 'info';
}

/**
 * Centralized color-coded activity logger for SHOESZON.
 * Strips PII (emails, passwords, addresses) before logging or persisting.
 */
export function logActivity(category, action, details = {}, explicitLevel) {
  const timestamp = new Date().toISOString();
  const level = resolveLogLevel(category, action, explicitLevel);
  const safeDetails = sanitizeDetails(details);

  const entry = {
    timestamp,
    level,
    category,
    action,
    details: safeDetails,
  };

  if (import.meta.env.DEV) {
    const style = LEVEL_STYLES[level] || LEVEL_STYLES.info;
    console.log(
      `%c SHOESZON %c [${category}] %c${action}`,
      `background:${style.bg};color:${style.text};padding:2px 6px;border-radius:3px;font-weight:700;`,
      `color:${style.labelColor};font-weight:700;`,
      'color:inherit;font-weight:600;',
      safeDetails
    );
  } else if (level === 'error' || level === 'warn') {
    console.warn(`[SHOESZON][${category}] ${action}`, safeDetails);
  }

  try {
    const existing = JSON.parse(localStorage.getItem(LOG_STORAGE_KEY) || '[]');
    const updated = [entry, ...existing].slice(0, MAX_STORED_LOGS);
    localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }

  if (import.meta.env.DEV && typeof fetch === 'function') {
    fetch('/__log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
      keepalive: true,
    }).catch(() => {});
  }

  return entry;
}

export function getActivityLogs() {
  try {
    return JSON.parse(localStorage.getItem(LOG_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function clearActivityLogs() {
  try {
    localStorage.removeItem(LOG_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
