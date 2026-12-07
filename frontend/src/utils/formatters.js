export function formatScore(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '0.00';
  }
  return Number(value).toFixed(2);
}

export function formatPercent(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '0.0%';
  }
  return `${Number(value).toFixed(1)}%`;
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export const RISK_COLORS = {
  LOW_RISK: '#16a34a',
  MEDIUM_RISK: '#ea580c',
  HIGH_RISK: '#dc2626',
};
