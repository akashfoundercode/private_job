import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, RotateCcw } from 'lucide-react';
import DataTable from '../../components/DataTable';
import Badge from '../../components/Badge';
import Loader from '../../components/Loader';
import Pagination from '../../components/Pagination';
import useDebounce from '../../hooks/useDebounce';
import usePagination from '../../hooks/usePagination';
import { getPayments } from '../../services/adminModulesService';
import { formatDate, NO_DATA } from '../../utils/formatters';

export default function SubscriptionsPage() {
  const { data: payments = [], isLoading, isError } = useQuery({
    queryKey: ['payments'],
    queryFn: () => getPayments(),
    retry: false,
  });
  const [q, setQ] = useState('');
  const debouncedQ = useDebounce(q, 250);

  const subscriptions = payments.filter(p => p.status === 'Approved').map(p => ({
    ...p,
    start: formatDate(p.startsAt),
    expiry: formatDate(p.expiresAt),
    status: !p.startsAt ? 'Approved' : Date.parse(p.startsAt) > Date.now() ? 'Upcoming'
      : p.expiresAt && Date.parse(p.expiresAt) <= Date.now() ? 'Expired' : 'Active',
  }));

  const rows = subscriptions.filter((s) =>
    `${s.user} ${s.mobile} ${s.plan}`.toLowerCase().includes(debouncedQ.toLowerCase())
  );
  const { page, totalPages, totalItems, startIndex, endIndex, paginatedItems, setPage } = usePagination(rows, 10);

  if (isLoading) return <Loader label="Loading subscriptions…" />;

  return (
    <section className="card space-y-5 rounded-xl shadow-xs">
      <div className="flex items-center gap-2.5">
        <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">Subscriptions</h2>
        <span className="rounded-full bg-accent-light px-3 py-0.5 text-xs font-bold sm:text-sm">{subscriptions.length}</span>
      </div>
      <div className="flex flex-col gap-3 rounded-xl border border-line/70 bg-page/70 p-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm"
            placeholder="Search by user, mobile or plan"
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
          />
        </div>
        <button type="button" onClick={() => { setQ(''); setPage(1); }} className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-primary/40 bg-white px-4 text-sm font-semibold text-primary">
          <RotateCcw size={14} /> Reset
        </button>
      </div>
      <DataTable
        rows={isError ? [] : paginatedItems}
        emptyMessage={isError ? 'Could not load records. Please retry.' : NO_DATA}
        columns={[
          { label: 'S.No.', render: (r) => `${r.id}.` },
          { label: 'User', render: (r) => <b>{r.user}</b> },
          { label: 'Mobile', key: 'mobile' },
          { label: 'Plan', key: 'plan' },
          { label: 'Amount', render: (r) => <b>{r.amount}</b> },
          { label: 'Start Date', key: 'start' },
          { label: 'Expiry Date', key: 'expiry' },
          { label: 'Status', render: (r) => <Badge value={r.status} /> },
        ]}
      />
      <Pagination page={page} totalPages={totalPages} totalItems={totalItems} startIndex={startIndex} endIndex={endIndex} onPageChange={setPage} itemLabel="subscriptions" />
    </section>
  );
}
