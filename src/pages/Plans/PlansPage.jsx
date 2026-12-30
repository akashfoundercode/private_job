import ActionButton from '../../components/ActionButton';
import usePendingAction from '../../hooks/usePendingAction';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Crown, Gift, Layers, Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../../components/Badge';
import DataTable from '../../components/DataTable';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';
import useDebounce from '../../hooks/useDebounce';
import { createPlanApi, getPlans, updatePlanApi } from '../../services/adminModulesService';
import { NO_DATA } from '../../utils/formatters';

const PLAN_ICONS = [Gift, Calendar, Layers, Crown];

const EMPTY_FORM = {
  name: '', type: 'Paid', price: '', validityDays: '', viewLimit: '', applyLimit: '', unlimitedApply: false, unlimitedViews: false, status: 'Active',
};

export default function PlansPage() {
  const action = usePendingAction();
  const queryClient = useQueryClient();
  const { data: plans = [], isLoading, isError } = useQuery({
    queryKey: ['plans'],
    queryFn: () => getPlans(),
    retry: false,
  });
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modal, setModal] = useState({ open: false, editing: null });
  const [form, setForm] = useState(EMPTY_FORM);
  const debouncedQ = useDebounce(q, 250);

  const rows = plans.filter(
    (p) => p.name.toLowerCase().includes(debouncedQ.toLowerCase()) && (!statusFilter || p.status === statusFilter)
  );

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['plans'] });

  const toggleStatus = async (plan) => {
    const nextStatus = plan.status === 'Active' ? 'inactive' : 'active';
    try {
      await updatePlanApi(plan.id, { status: nextStatus });
      await invalidate();
      toast.success('Plan status updated');
    } catch (err) {
      toast.error(err.message || 'Failed to update plan');
    }
  };

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setModal({ open: true, editing: null });
  };

  const openEdit = (p) => {
    setForm({
      name: p.name === NO_DATA ? '' : p.name,
      type: p.type || 'Paid',
      price: String(p.rawPrice ?? ''),
      validityDays: String(p.validityDays ?? ''),
      viewLimit: p.viewLimit === 'Unlimited' || p.viewLimit === NO_DATA ? '' : p.viewLimit,
      unlimitedApply: p.unlimitedApply,
      applyLimit: p.unlimitedApply || p.applyLimit === NO_DATA ? '' : p.applyLimit,
      unlimitedViews: p.unlimitedViews,
      status: p.status === 'Inactive' ? 'Inactive' : 'Active',
    });
    setModal({ open: true, editing: p });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const payload = {
      name: form.name,
      type: form.type.toLowerCase(),
      price: form.type === 'Free' ? 0 : Number(form.price || 0),
      validity_days: Number(form.validityDays || 30),
      job_view_limit: Number(form.viewLimit || 0),
      job_apply_limit: Number(form.applyLimit || 0),
      is_unlimited_view: Boolean(form.unlimitedViews),
      is_unlimited_apply: form.unlimitedApply,
      status: form.status.toLowerCase(),
    };
    try {
      if (modal.editing) {
        await updatePlanApi(modal.editing.id, payload);
      } else {
        await createPlanApi(payload);
      }
      await invalidate();
      toast.success(modal.editing ? 'Plan updated' : 'Plan added');
      setModal({ open: false, editing: null });
    } catch (err) {
      toast.error(err.message || 'Failed to save plan');
    }
  };

  const handleDelete = (plan) => {
    toast(`Delete plan is handled via status toggle (${plan.name})`);
  };

  if (isLoading) return <Loader label="Loading plans…" />;

  return (
    <section className="card space-y-5 rounded-xl shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">All Plans</h2>
          <span className="rounded-full bg-accent-light px-3 py-0.5 text-xs font-bold sm:text-sm">{plans.length}</span>
        </div>
        <button type="button" onClick={openAdd} className="btn btn-solid inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg px-4 text-sm font-bold">
          <Plus size={18} /> Add Plan
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-line/70 bg-page/70 p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm" placeholder="Search plan" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="h-10 rounded-lg border border-line bg-white px-3 text-sm font-medium" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
        <button type="button" onClick={() => { setQ(''); setStatusFilter(''); }} className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-primary/40 bg-white px-4 text-sm font-semibold text-primary">
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      <DataTable
        rows={isError ? [] : rows}
        emptyMessage={isError ? 'Could not load records. Please retry.' : NO_DATA}
        columns={[
          { label: 'S.No.', render: (r) => `${r.id}.` },
          {
            label: 'Plan Name',
            render: (r) => {
              const Icon = PLAN_ICONS[(r.id - 1) % PLAN_ICONS.length];
              return (
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary"><Icon size={18} /></span>
                  <b>{r.name}</b>
                </div>
              );
            },
          },
          { label: 'Price', render: (r) => <b>{r.price}</b> },
          { label: 'Validity', key: 'validity' },
          { label: 'Job View Limit', key: 'viewLimit' },
          { label: 'Job Apply Limit', key: 'applyLimit' },
          {
            label: 'Status',
            render: (r) => {
              const active = r.status === 'Active';
              return (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={active}
                    disabled={action.pending} onClick={() => action.run(() => toggleStatus(r), 'Updating plan…')}
                    className={`relative inline-flex h-6 w-11 cursor-pointer items-center rounded-full transition-colors ${active ? 'bg-success' : 'bg-neutral-300'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${active ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                  <Badge value={r.status} />
                </div>
              );
            },
          },
          {
            label: 'Actions',
            render: (r) => (
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => openEdit(r)} className="cursor-pointer rounded-lg bg-primary-light/70 p-2 text-primary hover:bg-primary hover:text-white"><Pencil size={16} /></button>
                <button type="button" onClick={() => handleDelete(r)} className="cursor-pointer rounded-lg bg-danger-light/80 p-2 text-danger hover:bg-danger hover:text-white"><Trash2 size={16} /></button>
              </div>
            ),
          },
        ]}
      />
      <p className="text-xs text-muted sm:text-sm">Showing 1–{rows.length} of {plans.length} plans</p>

      <Modal busy={action.pending} open={modal.open} onClose={() => setModal({ open: false, editing: null })} title={modal.editing ? 'Edit Plan' : 'Add Plan'}>
        <form onSubmit={action.submit(handleSave)} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              Plan Name (English)
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter plan name" className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal" />
            </label>

          </div>
          <div className="flex items-center gap-4 text-sm font-semibold">
            <span>Plan Type</span>
            {['Free', 'Paid'].map((t) => (
              <label key={t} className="flex cursor-pointer items-center gap-1.5 font-medium">
                <input type="radio" name="planType" checked={form.type === t} onChange={() => setForm({ ...form, type: t })} className="accent-primary" />
                {t}
              </label>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              Plan Price (₹)
              <input value={form.price} disabled={form.type === 'Free'} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Enter amount" className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal disabled:bg-page" />
            </label>
            <label className="block text-sm font-semibold">
              Validity in Days
              <input value={form.validityDays} onChange={(e) => setForm({ ...form, validityDays: e.target.value })} placeholder="Enter days" className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal" />
            </label>
            <label className="block text-sm font-semibold">
              Job View Limit
              <input value={form.viewLimit} disabled={form.unlimitedViews} onChange={(e) => setForm({ ...form, viewLimit: e.target.value })} placeholder="Enter view limit" className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal disabled:bg-page" />
            </label>
            <label className="block text-sm font-semibold">
              Job Apply Limit
              <input disabled={form.unlimitedApply} value={form.applyLimit} onChange={(e) => setForm({ ...form, applyLimit: e.target.value })} placeholder="Enter apply limit" className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal" />
            </label>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.unlimitedViews} onChange={(e) => setForm({ ...form, unlimitedViews: e.target.checked })} className="h-4 w-4 accent-primary" />
            Unlimited Job Views
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.unlimitedApply} onChange={(e) => setForm({ ...form, unlimitedApply: e.target.checked })} />
            Unlimited Job Applications
          </label>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold">Status</span>
            <button
              type="button"
              role="switch"
              aria-checked={form.status === 'Active'}
              onClick={() => setForm({ ...form, status: form.status === 'Active' ? 'Inactive' : 'Active' })}
              className={`relative inline-flex h-6 w-11 cursor-pointer items-center rounded-full ${form.status === 'Active' ? 'bg-success' : 'bg-neutral-300'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow ${form.status === 'Active' ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
            <Badge value={form.status} />
          </div>
          <div className="flex justify-end gap-2 border-t border-line pt-3">
            <button type="button" onClick={() => setModal({ open: false, editing: null })} className="btn cursor-pointer">Cancel</button>
            <ActionButton pending={action.pending} label="Saving…" type="submit" className="btn btn-solid cursor-pointer">Save</ActionButton>
          </div>
        </form>
      </Modal>
    </section>
  );
}
