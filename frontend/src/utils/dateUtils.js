/**
 * Split an ISO timestamp into local YYYY-MM-DD and HH:mm values for HTML date/time inputs.
 */
export function splitIsoToLocalDateAndTime(isoString) {
  if (!isoString) {
    const fallback = new Date(Date.now() + 60 * 60 * 1000);
    return {
      date: formatLocalDateInput(fallback),
      time: formatLocalTimeInput(fallback),
    };
  }
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) {
    return { date: '', time: '' };
  }
  return {
    date: formatLocalDateInput(d),
    time: formatLocalTimeInput(d),
  };
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

export function formatLocalDateInput(dateObj) {
  return `${dateObj.getFullYear()}-${pad2(dateObj.getMonth() + 1)}-${pad2(dateObj.getDate())}`;
}

export function formatLocalTimeInput(dateObj) {
  return `${pad2(dateObj.getHours())}:${pad2(dateObj.getMinutes())}`;
}

/**
 * Combine local YYYY-MM-DD date and HH:mm time strings into an ISO-8601 UTC string.
 */
export function combineLocalDateAndTime(dateStr, timeStr) {
  if (!dateStr || !timeStr) return null;
  const combined = new Date(`${dateStr}T${timeStr}:00`);
  if (Number.isNaN(combined.getTime())) return null;
  return combined.toISOString();
}

export function formatDisplayDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatDisplayDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
