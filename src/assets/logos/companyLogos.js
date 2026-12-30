const toDataUrl = (bg1, bg2, shape) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
      <rect width="64" height="64" rx="14" fill="url(#g)"/>
      ${shape}
    </svg>`
  )}`;

export const COMPANY_LOGOS = {
  'Binmo Tech': toDataUrl(
    '#2563eb', '#1e40af',
    '<path d="M24 22l-9 10 9 10M40 22l9 10-9 10M35 19l-6 26" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
  ),
  'Bright Sales': toDataUrl(
    '#f59e0b', '#d97706',
    '<path d="M16 42l12-12 8 8 12-14M38 24h10v10" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
  ),
  'FinEdge': toDataUrl(
    '#059669', '#065f46',
    '<path d="M22 20h20M22 28h18M28 20c5 0 8 3 8 8s-4 8-10 8l12 12" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
  ),
  'CodeAxis Technologies': toDataUrl(
    '#7c3aed', '#4c1d95',
    '<polygon points="32,14 48,23 48,41 32,50 16,41 16,23" stroke="#fff" stroke-width="3.5" fill="none"/><circle cx="32" cy="32" r="6" fill="#fff"/>'
  ),
  'HelpDesk India': toDataUrl(
    '#0284c7', '#0369a1',
    '<path d="M18 34v-4a14 14 0 0128 0v4M18 34a4 4 0 004 4h2v-8h-2a4 4 0 00-4 4zm28 0a4 4 0 01-4 4h-2v-8h2a4 4 0 014 4z" stroke="#fff" stroke-width="3.5" fill="none"/>'
  ),
  'Apex Manufacturing': toDataUrl(
    '#475569', '#1e293b',
    '<circle cx="32" cy="32" r="10" stroke="#fff" stroke-width="4" fill="none"/><path d="M32 14v6M32 44v6M14 32h6M44 32h6M19 19l4 4M41 41l4 4M45 19l-4 4M23 41l-4 4" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>'
  ),
  'Bright Future Academy': toDataUrl(
    '#db2777', '#9d174d',
    '<path d="M14 27l18-9 18 9-18 9-18-9z" fill="#fff"/><path d="M22 32v9c0 3 4.5 6 10 6s10-3 10-6v-9" stroke="#fff" stroke-width="3.5" fill="none"/>'
  ),
  'CarePlus Hospital': toDataUrl(
    '#dc2626', '#991b1b',
    '<path d="M27 16h10v11h11v10H37v11H27V37H16V27h11V16z" fill="#fff"/>'
  ),
  'GrowthWave Media': toDataUrl(
    '#ea580c', '#9a3412',
    '<path d="M16 36l8-8 7 6 10-12 7 6" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="48" cy="28" r="4" fill="#fff"/>'
  ),
  'SwiftMove Logistics': toDataUrl(
    '#0d9488', '#115e59',
    '<rect x="14" y="22" width="24" height="16" rx="2" stroke="#fff" stroke-width="3.5" fill="none"/><path d="M38 26h8l4 6v6h-12V26z" stroke="#fff" stroke-width="3.5" fill="none"/><circle cx="22" cy="43" r="4" fill="#fff"/><circle cx="43" cy="43" r="4" fill="#fff"/>'
  ),
  'Royal Residency': toDataUrl(
    '#800020', '#4c0519',
    '<path d="M16 42l4-18 12 10 12-10 4 18H16z" fill="#ffc107"/><rect x="16" y="45" width="32" height="4" rx="2" fill="#fff"/>'
  ),
  'TalentBridge Solutions': toDataUrl(
    '#4f46e5', '#312e81',
    '<circle cx="24" cy="25" r="6" fill="#fff"/><circle cx="40" cy="25" r="6" fill="#fff"/><path d="M14 45c0-6 4.5-10 10-10s10 4 10 10M30 45c0-6 4.5-10 10-10s10 4 10 10" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none"/>'
  ),
};
