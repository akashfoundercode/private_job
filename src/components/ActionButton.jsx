import { LoaderCircle } from 'lucide-react';

export default function ActionButton({ pending, label, children, disabled, ...props }) {
  return (
    <button {...props} disabled={pending || disabled} aria-busy={pending}>
      {pending ? (
        <span role="status" className="inline-flex items-center justify-center gap-2 align-middle">
          <LoaderCircle size={16} aria-hidden="true" className="animate-spin" />
          {label}
        </span>
      ) : children}
    </button>
  );
}
