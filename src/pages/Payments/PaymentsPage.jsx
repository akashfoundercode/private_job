import { useSearchParams } from 'react-router-dom';
import ActionButton from '../../components/ActionButton';
import usePendingAction from '../../hooks/usePendingAction';
import { Fragment, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Image as ImageIcon, RotateCcw, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../../components/Badge';
import Loader from '../../components/Loader';
import Pagination from '../../components/Pagination';
import useDebounce from '../../hooks/useDebounce';
import usePagination from '../../hooks/usePagination';
import Modal from '../../components/Modal';
import { getPayment, getPayments, updatePaymentStatusApi } from '../../services/adminModulesService';
import { formatDateTime, NO_DATA } from '../../utils/formatters';

const getInitials = (name = '') =>
  name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

export default function PaymentsPage() {
  const action = usePendingAction();
  const queryClient = useQueryClient();
  const { data: payments = [], isLoading, isError } = useQuery({
    queryKey: ['payments'],
    queryFn: () => getPayments(),
    retry: false,
  });
  const [params, setParams] = useSearchParams();
  const selectedId = params.get('review');
  const openReview = (id) => {
    setActiveAction(null);
    setRejectReason('');
    setParams(id == null ? {} : { review: String(id) }, { replace: true });
  };
  const { data: details, isFetching: loadingDetails, refetch: reloadDetails, isError: detailError } = useQuery({
    queryKey: ['payments', selectedId],
    queryFn: () => getPayment(selectedId),
    enabled: Boolean(selectedId),
    retry: false,
  });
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

  const verify = async (payment, status) => {
    const note = status === 'approved' ? 'Payment verified' : rejectReason.trim();
    try {
      await updatePaymentStatusApi(payment.id, status, note);
    } catch (error) {
      toast.error(error.message || 'Could not update payment');
      return;
    }

    const updated = status === 'approved' ? 'Approved' : 'Rejected';
    queryClient.setQueryData(['payments'], rows => rows?.map(row =>
      String(row.id) === String(payment.id) ? { ...row, status: updated, reason: note } : row
    ));
    setActiveAction(null);
    setRejectReason('');
    if (selectedId) openReview(null);
    toast.success(`Payment ${status}`);
    await Promise.all(['payments', 'users', 'dashboard'].map(key =>
      queryClient.invalidateQueries({ queryKey: [key] })
    ));
  };

  const decisions = (payment) => (
    <div className="flex items-center gap-2">
      {['approve', 'reject'].map(type => (
        <button key={type} type="button" disabled={action.pending}
          onClick={() => { setActiveAction({ id: payment.id, type }); setRejectReason(''); }}
          className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-bold disabled:opacity-50 ${
            type === 'approve' ? 'border-success/40 bg-success-light text-success hover:bg-success hover:text-white'
              : 'border-danger/40 bg-danger-light text-danger hover:bg-danger hover:text-white'
          }`}>
          {type === 'approve' ? 'Approve' : 'Reject'}
        </button>
      ))}
    </div>
  );

  const confirmation = (payment) => {
    const approve = activeAction.type === 'approve';
    return (
      <div className={`flex flex-wrap items-center justify-between gap-3 rounded-lg p-3 ${approve ? 'bg-success-light' : 'bg-danger-light'}`}>
        {approve ? (
          <p className="text-sm font-semibold text-success">Approve {payment.amount} for {payment.user} · {payment.plan}?</p>
        ) : (
          <label className="min-w-48 flex-1 text-xs font-bold text-danger">
            Rejection reason *
            <input required disabled={action.pending} value={rejectReason} onChange={e => setRejectReason(e.target.value)}
              placeholder="Enter rejection reason" className="mt-1 h-10 w-full rounded-md border border-line bg-white px-3 text-sm font-normal text-neutral-900" />
          </label>
        )}
        <div className="flex gap-2">
          <button type="button" disabled={action.pending} onClick={() => setActiveAction(null)}
            className="cursor-pointer rounded-md border border-line bg-white px-3 py-2 text-xs font-semibold">Cancel</button>
          <ActionButton type="button" pending={action.pending} label={approve ? 'Approving…' : 'Rejecting…'}
            disabled={!approve && !rejectReason.trim()}
            onClick={() => action.run(() => verify(payment, approve ? 'approved' : 'rejected'))}
            className={`cursor-pointer rounded-md px-3 py-2 text-xs font-bold text-white disabled:opacity-60 ${approve ? 'bg-success' : 'bg-danger'}`}>
            {approve ? 'Confirm Approval' : 'Confirm Rejection'}
          </ActionButton>
        </div>
      </div>
    );
  };

  if (isLoading && !selectedId) return <Loader label="Loading payment requests…" />;

  const displayRows = isError ? [] : paginatedItems;

  return (
    <section className="card space-y-5 rounded-xl shadow-xs">
      <div className="flex items-center gap-2.5">
        <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">Payment Verification</h2>
        <span className="rounded-full bg-accent-light px-3 py-0.5 text-xs font-bold sm:text-sm">{rows.length}</span>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-line/70 bg-page/70 p-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:min-w-60 sm:flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm" placeholder="Search name, mobile or UTR" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        </div>
        <select className="h-10 rounded-lg border border-line bg-white px-3 text-sm font-medium" value={planFilter} onChange={(e) => { setPlanFilter(e.target.value); setPage(1); }}>
          <option value="">All Plans</option>
          {[...new Set(payments.map(p => p.plan))].map(plan => <option key={plan}>{plan}</option>)}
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
            {displayRows.map((r, index) => (
              <Fragment key={r.id}>
                <tr className="border-t border-line">
                  <td className="p-3.5 text-sm font-medium">{startIndex + index}.</td>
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
                    <button type="button" disabled={action.pending} onClick={() => openReview(r.id)}
                      className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-primary hover:underline">
                      <ImageIcon size={16} /> View
                    </button>
                  </td>
                  <td className="p-3.5 text-sm font-medium whitespace-nowrap">{r.submittedOn}</td>
                  <td className="p-3.5"><Badge value={r.status} /></td>
                  <td className="p-3.5">
                    {r.status === 'Pending' ? decisions(r) : <span className="text-muted">—</span>}
                  </td>
                </tr>
                {r.status === 'Rejected' && r.reason && (
                  <tr className="bg-danger-light/50">
                    <td colSpan={9} className="px-4 py-2 text-xs font-medium text-danger">
                      <b>Rejection reason:</b> {r.reason}
                    </td>
                  </tr>
                )}
                {!selectedId && r.status === 'Pending' && activeAction?.id === r.id && (
                  <tr><td colSpan={9} className="px-4 py-2">{confirmation(r)}</td></tr>
                )}
              </Fragment>
            ))}
            {!displayRows.length && (
              <tr>
                <td colSpan={9} className="p-6 text-center text-muted">{isError ? 'Could not load payments.' : NO_DATA}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Modal busy={action.pending} open={Boolean(selectedId)} onClose={() => openReview(null)}
        title="Payment Verification" maxWidth="max-w-3xl">
        {loadingDetails ? <Loader label="Loading payment…" /> : detailError ? (
          <div role="alert">Could not load payment. <button className="font-semibold text-primary" onClick={() => reloadDetails()}>Retry</button></div>
        ) : details && (
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-page p-3">
              <h3 className="mb-2 text-sm font-bold">Payment screenshot</h3>
              {details.screenshotUrl ? (
                <a href={details.screenshotUrl} target="_blank" rel="noreferrer" className="block text-center text-xs font-semibold text-primary">
                  <img src={details.screenshotUrl} alt="Payment screenshot" className="mb-3 max-h-96 w-full rounded-lg object-contain" />
                  Open full size ↗
                </a>
              ) : <p className="text-sm text-muted">No screenshot available</p>}
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <strong className="text-2xl">{details.amount}</strong>
                <Badge value={details.status} />
              </div>
              <dl className="divide-y divide-line text-sm">
                {Object.entries({
                  User: details.user, Mobile: details.mobile, Plan: details.plan,
                  'UTR number': details.utr, 'Submitted on': details.submittedAt,
                  ...(details.verifiedAt && { 'Reviewed on': formatDateTime(details.verifiedAt) }),
                }).map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3 py-2">
                    <dt className="shrink-0 text-muted">{label}</dt>
                    <dd className="break-all text-right font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
              {details.reason && <p className="break-words text-sm"><b>{details.status === 'Rejected' ? 'Rejection reason' : 'Admin note'}</b> · {details.reason}</p>}
              {details.status === 'Pending' && (activeAction?.id === details.id ? confirmation(details) : decisions(details))}
            </div>
          </div>
        )}
      </Modal>
      <Pagination page={page} totalPages={totalPages} totalItems={totalItems} startIndex={startIndex} endIndex={endIndex} onPageChange={setPage} itemLabel="payment requests" />
    </section>
  );
}
