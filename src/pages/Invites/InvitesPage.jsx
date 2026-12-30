import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RotateCcw, Search } from 'lucide-react';
import DataTable from '../../components/DataTable';
import Loader from '../../components/Loader';
import Pagination from '../../components/Pagination';
import useDebounce from '../../hooks/useDebounce';
import usePagination from '../../hooks/usePagination';
import { getInvites } from '../../services/userService';
import useUsers from '../../hooks/useUsers';
import { NO_DATA } from '../../utils/formatters';

const getInitials = (name = '') =>
  name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

export default function InvitesPage() {
  const { users, isLoading: loadingUsers, isError: usersError } = useUsers();
  const { data: invites = [], isLoading, isError: invitesError } = useQuery({
    queryKey: ['people', users.map(user => user.id)],
    queryFn: ({ signal }) => getInvites(users, signal),
    enabled: users.length > 0,
    staleTime: 60000,
    retry: false,
  });
  const [q, setQ] = useState('');
  const [invitedByFilter, setInvitedByFilter] = useState('');
  const debouncedQ = useDebounce(q, 250);

  const referrers = [...new Set(invites.map((i) => i.invitedBy).filter((v) => v && v !== NO_DATA))];
  const rows = invites.filter(
    (i) =>
      `${i.invitedBy} ${i.userMobile} ${i.contactName} ${i.contactNumber}`.toLowerCase().includes(debouncedQ.toLowerCase()) &&
      (!invitedByFilter || i.invitedBy === invitedByFilter)
  );
  const { page, totalPages, totalItems, startIndex, endIndex, paginatedItems, setPage } = usePagination(rows, 10);

  const isError = usersError || invitesError;
  if (loadingUsers || isLoading) return <Loader label="Loading invited people…" />;

  return (
    <section className="card space-y-5 rounded-xl shadow-xs">
      <div className="flex items-center gap-2.5">
        <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">Total Invited People</h2>
        <span className="rounded-full bg-accent-light px-3 py-0.5 text-xs font-bold sm:text-sm">{invites.length}</span>
      </div>
      <div className="flex flex-col gap-3 rounded-xl border border-line/70 bg-page/70 p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm"
            placeholder="Search by name or mobile"
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="h-10 rounded-lg border border-line bg-white px-3 text-sm font-medium"
          value={invitedByFilter}
          onChange={(e) => { setInvitedByFilter(e.target.value); setPage(1); }}
        >
          <option value="">Invited By</option>
          {referrers.map((r) => <option key={r}>{r}</option>)}
        </select>
        <button type="button" onClick={() => { setQ(''); setInvitedByFilter(''); setPage(1); }} className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-primary/40 bg-white px-4 text-sm font-semibold text-primary">
          <RotateCcw size={14} /> Reset
        </button>
      </div>
      <DataTable
        rows={isError ? [] : paginatedItems}
        emptyMessage={isError ? 'Could not load records. Please retry.' : NO_DATA}
        columns={[
          { label: 'S.No.', render: (r) => `${r.id}.` },
          {
            label: 'Invited By',
            render: (inv) => (
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-bold text-primary">
                  {getInitials(inv.invitedBy)}
                </span>
                <b>{inv.invitedBy}</b>
              </div>
            ),
          },
          { label: 'User Mobile', key: 'userMobile' },
          { label: 'Contact Name', key: 'contactName' },
          { label: 'Contact Number', key: 'contactNumber' },
          { label: 'Invited Date', key: 'invitedDate' },
        ]}
      />
      <Pagination page={page} totalPages={totalPages} totalItems={totalItems} startIndex={startIndex} endIndex={endIndex} onPageChange={setPage} itemLabel="contacts" />
    </section>
  );
}
