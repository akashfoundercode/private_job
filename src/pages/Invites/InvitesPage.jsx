import { useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import useDebounce from '../../hooks/useDebounce';
import usePagination from '../../hooks/usePagination';

const INVITES = [
  { id: 1, invitedBy: 'Rahul Kumar', userMobile: '98XXXX3210', contactName: 'Priya Singh', contactNumber: '87XXXX4512', invitedDate: '30 Dec 2026' },
  { id: 2, invitedBy: 'Rahul Kumar', userMobile: '98XXXX3210', contactName: 'Amit Verma', contactNumber: '99XXXX6734', invitedDate: '30 Dec 2026' },
  { id: 3, invitedBy: 'Neha Sharma', userMobile: '76XXXX1290', contactName: 'Riya Kapoor', contactNumber: '95XXXX5341', invitedDate: '30 Dec 2026' },
  { id: 4, invitedBy: 'Ravi Gupta', userMobile: '88XXXX2456', contactName: 'Suman Yadav', contactNumber: '79XXXX3165', invitedDate: '30 Dec 2026' },
  { id: 5, invitedBy: 'Anjali Das', userMobile: '91XXXX1345', contactName: 'Vijay Kumar', contactNumber: '84XXXX6712', invitedDate: '29 Dec 2026' },
  { id: 6, invitedBy: 'Rahul Kumar', userMobile: '98XXXX3210', contactName: 'Ravi Gupta', contactNumber: '88XXXX2456', invitedDate: '29 Dec 2026' },
  { id: 7, invitedBy: 'Karan Shah', userMobile: '97XXXX8123', contactName: 'Mohit Jain', contactNumber: '72XXXX5183', invitedDate: '29 Dec 2026' },
  { id: 8, invitedBy: 'Sneha Roy', userMobile: '86XXXX5678', contactName: 'Pooja Patel', contactNumber: '78XXXX2684', invitedDate: '29 Dec 2026' },
];

const getInitials = (name = '') =>
  name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

export default function InvitesPage() {
  const [q, setQ] = useState('');
  const [invitedByFilter, setInvitedByFilter] = useState('');
  const debouncedQ = useDebounce(q, 250);

  const referrers = [...new Set(INVITES.map((i) => i.invitedBy))];
  const rows = INVITES.filter(
    (i) =>
      `${i.invitedBy} ${i.userMobile} ${i.contactName} ${i.contactNumber}`.toLowerCase().includes(debouncedQ.toLowerCase()) &&
      (!invitedByFilter || i.invitedBy === invitedByFilter)
  );
  const { page, totalPages, totalItems, startIndex, endIndex, paginatedItems, setPage } = usePagination(rows, 10);

  return (
    <section className="card space-y-5 rounded-xl shadow-xs">
      <div className="flex items-center gap-2.5">
        <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">Total Invited People</h2>
        <span className="rounded-full bg-accent-light px-3 py-0.5 text-xs font-bold sm:text-sm">{INVITES.length}</span>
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
        rows={paginatedItems}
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
