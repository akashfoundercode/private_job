export const NO_DATA = 'No data';

export const orNoData = (value) => {
  if (value === undefined || value === null || value === '') return NO_DATA;
  return value;
};

export const formatCurrency = (amount) => {
  if (amount === undefined || amount === null || amount === '') return NO_DATA;
  const num = Number(amount);
  return Number.isNaN(num) ? String(amount) : `₹${num.toLocaleString('en-IN')}`;
};

export const formatNumber = (value) => {
  if (value === undefined || value === null || value === '') return NO_DATA;
  const num = Number(value);
  return Number.isNaN(num) ? String(value) : num.toLocaleString('en-IN');
};

export const formatDate = (value) => {
  if (!value) return NO_DATA;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const normalizeStatus = (status) => {
  if (!status) return NO_DATA;
  return String(status)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

export const isEnabled = (value) => [true, 1, '1', 'true'].includes(value);

export const formatRange = (min, max, currency = false) => {
  const format = currency ? formatCurrency : formatNumber;
  const low = format(min);
  const high = format(max);
  if (low === NO_DATA && high === NO_DATA) return NO_DATA;
  const range = low === NO_DATA ? `Up to ${high}` : high === NO_DATA ? `From ${low}` : `${low} – ${high}`;
  return currency ? range : `${range} years`;
};

export const formatDateTime = (value) => {
  if (!value || Number.isNaN(Date.parse(value))) return NO_DATA;
  return new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
};
