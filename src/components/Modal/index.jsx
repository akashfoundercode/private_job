import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, busy = false, onClose, title, subtitle, maxWidth = 'max-w-lg', children }) {
  useEffect(() => {
    if (!open || busy) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, busy, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/60 p-4 backdrop-blur-xs"
      onClick={busy ? undefined : onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-2xl border border-white/20 bg-white shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35)] ${maxWidth}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-primary via-[#b3002d] to-accent" />
        <div className="flex items-center justify-between border-b border-line/80 px-6 py-4">
          <div>
            <h3 className="text-lg font-bold text-neutral-900">{title}</h3>
            {busy && <span role="status" className="sr-only">Processing request…</span>}
            {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            disabled={busy}
            aria-label="Close modal"
            onClick={busy ? undefined : onClose}
            className="cursor-pointer rounded-lg p-1.5 text-muted transition hover:bg-neutral-100 hover:text-neutral-900"
          >
            <X size={20} />
          </button>
        </div>
        <div inert={busy ? '' : undefined} className="overflow-y-auto p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
