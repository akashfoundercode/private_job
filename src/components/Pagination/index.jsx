import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  page,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  onPageChange,
  itemLabel = 'records',
}) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const navBtn =
    'inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-line bg-white text-neutral-700 transition hover:border-primary/40 hover:bg-primary-light/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:bg-white disabled:hover:text-neutral-700';

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-line/80 pt-4 sm:flex-row">
      <p className="text-xs text-muted sm:text-sm">
        Showing <b className="text-neutral-900">{startIndex}–{endIndex}</b> of{' '}
        <b className="text-neutral-900">{totalItems}</b> {itemLabel}
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={navBtn}
        >
          <ChevronLeft size={16} />
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-lg px-2.5 text-sm font-semibold transition ${
              p === page
                ? 'bg-primary text-white shadow-sm shadow-primary/25'
                : 'border border-line bg-white text-neutral-700 hover:border-primary/40 hover:bg-primary-light/40 hover:text-primary'
            }`}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          aria-label="Next page"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className={navBtn}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
