const TONE = {
  Active: 'bg-success-light text-success',
  Shortlisted: 'bg-success-light text-success',
  Selected: 'bg-success-light text-success',
  Approved: 'bg-success-light text-success',
  Sent: 'bg-success-light text-success',
  Paid: 'bg-success-light text-success',
  Joined: 'bg-success-light text-success',
  Blocked: 'bg-danger-light text-danger',
  Inactive: 'bg-head text-neutral-700',
  Expired: 'bg-danger-light text-danger',
  Rejected: 'bg-danger-light text-danger',
  Failed: 'bg-danger-light text-danger',
  'Under Review': 'bg-info-light text-info',
  'Interview Scheduled': 'bg-accent-light text-neutral-900',
  'Interview Completed': 'bg-info-light text-info',
  Pending: 'bg-accent-light text-neutral-900',
  Applied: 'bg-head text-neutral-700',
};

export default function Badge({ value }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold ${TONE[value] ?? 'bg-head text-neutral-800'}`}>
      {value}
    </span>
  );
}
