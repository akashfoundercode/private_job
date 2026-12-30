import { Fragment, useState } from 'react';
import { Image as ImageIcon, RotateCcw, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../../components/Badge';
import Pagination from '../../components/Pagination';
import useDebounce from '../../hooks/useDebounce';
import usePagination from '../../hooks/usePagination';

const INITIAL_PAYMENTS = [
  { id: 1, user: 'Rahul Kumar', mobile: '98XXXX3210', plan: 'Monthly', amount: '₹99', utr: '629482716035', submittedOn: '29 Dec 2026', status: 'Approved', reason: '' },
  { id: 2, user: 'Priya Singh', mobile: '87XXXX4512', plan: 'Quarterly', amount: '₹199', utr: '629482716053', submittedOn: '29 Dec 2026', status: 'Rejected', reason: 'UTR does not match the payment screenshot.' },
  { id: 3, user: 'Amit Verma', mobile: '99XXXX6734', plan: 'Yearly', amount: '₹499', utr: '629482716081', submittedOn: '30 Dec 2026', status: 'Pending', reason: '' },
  { id: 4, user: 'Neha Sharma', mobile: '76XXXX1290', plan: 'Monthly', amount: '₹99', utr: '629482716096', submittedOn: '30 Dec 2026', status: 'Pending', reason: '' },
];

const getInitials = (name = '') =>
  name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

export default function PaymentsPage() {
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);
  const [q, setQ] = useState('');
  const [planFilter, setPlanFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [activeAction, setActiveAction] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const debouncedQ = useDebounce(q, 250);

  const rows = payments.filter(
    (p) =>
      `${p.user} ${p.mobile} ${p.utr}`.toLowerCase().includes(debouncedQ.toLowerCase()) &&
      (!planFilter || p.plan === planFilter) &&
      (!statusFilter || p.status === statusFilter)
  );

  const { page, totalPages, totalItems, startIndex, endIndex, paginatedItems, setPage } = usePagination(rows, 10);

  const confirmApprove = (id) => {
    setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'Approved', reason: '' } : p)));
    setActiveAction(null);
    toast.success('Payment approved');
  };

  const confirmReject = (id) => {
    if (!rejectReason.trim()) {
      toast.error('Please enter rejection reason');
      return;
    }
    setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'Rejected', reason: rejectReason.trim() } : p)));
    setActiveAction(null);
    setRejectReason('');
    toast.success('Payment rejected');
  };

  return (
    <section className="card space-y-5 rounded-xl shadow-xs">
      <div className="flex items-center gap-2.5">
        <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">Payment Requests</h2>
        <span className="rounded-full bg-accent-light px-3 py-0.5 text-xs font-bold sm:text-sm">{payments.length}</span>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-line/70 bg-page/70 p-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:min-w-60 sm:flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm" placeholder="Search name, mobile or UTR" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        </div>
        <select className="h-10 rounded-lg border border-line bg-white px-3 text-sm font-medium" value={planFilter} onChange={(e) => { setPlanFilter(e.target.value); setPage(1); }}>
          <option value="">All Plans</option>
          <option value="Monthly">Monthly</option>
          <option value="Quarterly">Quarterly</option>
          <option value="Yearly">Yearly</option>
        </select>
        <select className="h-10 rounded-lg border border-line bg-white px-3 text-sm font-medium" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
        <button type="button" onClick={() => { setQ(''); setPlanFilter(''); setStatusFilter(''); setPage(1); }} className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-primary/40 bg-white px-4 text-sm font-semibold text-primary">
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      <div className="overflow-x-auto rounded-md border border-line">
        <table className="w-full text-left">
          <thead className="bg-head">
            <tr>
              {['S.No.', 'User Details', 'Plan', 'Amount', 'UTR Number', 'Screenshot', 'Submitted On', 'Status', 'Actions'].map((h) => (
                <th key={h} className="p-3.5 text-xs font-bold uppercase tracking-wider text-neutral-700">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedItems.map((r) => (
              <Fragment key={r.id}>
                <tr className="border-t border-line">
                  <td className="p-3.5 text-sm font-medium">{r.id}.</td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-bold text-primary">
                        {getInitials(r.user)}
                      </span>
                      <div>
                        <p className="font-bold text-neutral-900">{r.user}</p>
                        <p className="text-xs text-muted">{r.mobile}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 text-sm font-medium">{r.plan}</td>
                  <td className="p-3.5 text-sm font-bold">{r.amount}</td>
                  <td className="p-3.5 text-sm font-medium">{r.utr}</td>
                  <td className="p-3.5 text-sm">
                    <button type="button" onClick={() => toast(`Viewing screenshot for UTR ${r.utr}`)} className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-primary hover:underline">
                      <ImageIcon size={16} /> View
                    </button>
                  </td>
                  <td className="p-3.5 text-sm font-medium whitespace-nowrap">{r.submittedOn}</td>
                  <td className="p-3.5"><Badge value={r.status} /></td>
                  <td className="p-3.5">
                    {r.status === 'Pending' ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveAction({ id: r.id, type: 'approve' })}
                          className="cursor-pointer rounded-md border border-success/40 bg-success-light px-3 py-1 text-xs font-bold text-success hover:bg-success hover:text-white"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveAction({ id: r.id, type: 'reject' }); setRejectReason(''); }}
                          className="cursor-pointer rounded-md border border-danger/40 bg-danger-light px-3 py-1 text-xs font-bold text-danger hover:bg-danger hover:text-white"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                </tr>
                {r.status === 'Rejected' && r.reason && (
                  <tr className="bg-danger-light/50">
                    <td colSpan={9} className="px-4 py-2 text-xs font-medium text-danger">
                      <b>Rejection reason:</b> {r.reason}
                    </td>
                  </tr>
                )}
                {activeAction?.id === r.id && activeAction.type === 'approve' && (
                  <tr className="bg-success-light/60">
                    <td colSpan={9} className="px-4 py-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-success">Approve {r.amount} for {r.user}?</span>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => setActiveAction(null)} className="cursor-pointer rounded-md border border-line bg-white px-3 py-1 text-xs font-semibold">Cancel</button>
                          <button type="button" onClick={() => confirmApprove(r.id)} className="cursor-pointer rounded-md bg-success px-3 py-1 text-xs font-bold text-white">Confirm Approval</button>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
                {activeAction?.id === r.id && activeAction.type === 'reject' && (
                  <tr className="bg-danger-light/60">
                    <td colSpan={9} className="px-4 py-3">
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-danger">Reject Reason *</p>
                        <div className="flex flex-col gap-2 sm:flex-row">
                          <input
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Payment screenshot is unclear. Please upload a clear image."
                            className="h-9 flex-1 rounded-md border border-line bg-white px-3 text-sm"
                          />
                          <div className="flex gap-2">
                            <button type="button" onClick={() => setActiveAction(null)} className="cursor-pointer rounded-md border border-line bg-white px-3 py-1 text-xs font-semibold">Cancel</button>
                            <button type="button" onClick={() => confirmReject(r.id)} className="cursor-pointer rounded-md bg-danger px-3 py-1 text-xs font-bold text-white">Confirm Rejection</button>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} totalPages={totalPages} totalItems={totalItems} startIndex={startIndex} endIndex={endIndex} onPageChange={setPage} itemLabel="payment requests" />
    </section>
  );
}
