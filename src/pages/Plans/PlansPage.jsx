import { useState } from 'react';
import { Calendar, Crown, Gift, Layers, Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../../components/Badge';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import useDebounce from '../../hooks/useDebounce';

const PLAN_ICONS = [Gift, Calendar, Layers, Crown];

const INITIAL_PLANS = [
  { id: 1, name: 'Free Plan', nameHi: 'फ्री प्लान', type: 'Free', price: '₹0', validity: 'Unlimited', viewLimit: '5', applyLimit: '2', unlimitedViews: false, status: 'Active' },
  { id: 2, name: 'Monthly Plan', nameHi: 'मासिक प्लान', type: 'Paid', price: '₹99', validity: '30 days', viewLimit: '20', applyLimit: '10', unlimitedViews: false, status: 'Active' },
  { id: 3, name: 'Quarterly Plan', nameHi: 'तिमाही प्लान', type: 'Paid', price: '₹199', validity: '90 days', viewLimit: '50', applyLimit: '30', unlimitedViews: false, status: 'Active' },
  { id: 4, name: 'Yearly Plan', nameHi: 'वार्षिक प्लान', type: 'Paid', price: '₹499', validity: '365 days', viewLimit: 'Unlimited', applyLimit: '100', unlimitedViews: true, status: 'Active' },
];

const EMPTY_FORM = {
  name: '', nameHi: '', type: 'Paid', price: '', validityDays: '', viewLimit: '', applyLimit: '', unlimitedViews: false, status: 'Active',
};

export default function PlansPage() {
  const [plans, setPlans] = useState(INITIAL_PLANS);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modal, setModal] = useState({ open: false, editing: null });
  const [form, setForm] = useState(EMPTY_FORM);
  const debouncedQ = useDebounce(q, 250);

  const rows = plans.filter(
    (p) => p.name.toLowerCase().includes(debouncedQ.toLowerCase()) && (!statusFilter || p.status === statusFilter)
  );

  const toggleStatus = (id) => {
    setPlans((prev) => prev.map((p) => (p.id === id ? { ...p, status: p.status === 'Active' ? 'Inactive' : 'Active' } : p)));
    toast.success('Plan status updated');
  };

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setModal({ open: true, editing: null });
  };

  const openEdit = (p) => {
    setForm({
      name: p.name,
      nameHi: p.nameHi || '',
      type: p.type,
      price: p.price.replace('₹', ''),
      validityDays: p.validity.replace(' days', ''),
      viewLimit: p.viewLimit === 'Unlimited' ? '' : p.viewLimit,
      applyLimit: p.applyLimit,
      unlimitedViews: p.unlimitedViews,
      status: p.status,
    });
    setModal({ open: true, editing: p });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const payload = {
      name: form.name,
      nameHi: form.nameHi,
      type: form.type,
      price: form.type === 'Free' ? '₹0' : `₹${form.price || 0}`,
      validity: form.validityDays === 'Unlimited' || !form.validityDays ? 'Unlimited' : `${form.validityDays} days`,
      viewLimit: form.unlimitedViews ? 'Unlimited' : form.viewLimit || '0',
      applyLimit: form.applyLimit || '0',
      unlimitedViews: form.unlimitedViews,
      status: form.status,
    };
    if (modal.editing) {
      setPlans((prev) => prev.map((p) => (p.id === modal.editing.id ? { ...p, ...payload } : p)));
      toast.success('Plan updated');
    } else {
      setPlans((prev) => [...prev, { id: prev.length + 1, ...payload }]);
      toast.success('Plan added');
    }
    setModal({ open: false, editing: null });
  };

  const handleDelete = (plan) => {
    setPlans((prev) => prev.filter((p) => p.id !== plan.id));
    toast.success(`${plan.name} deleted`);
  };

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
        rows={rows}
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
                    onClick={() => toggleStatus(r.id)}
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

      <Modal open={modal.open} onClose={() => setModal({ open: false, editing: null })} title={modal.editing ? 'Edit Plan' : 'Add Plan'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              Plan Name (English)
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter plan name" className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal" />
            </label>
            <label className="block text-sm font-semibold">
              Plan Name (Hindi)
              <input value={form.nameHi} onChange={(e) => setForm({ ...form, nameHi: e.target.value })} placeholder="Enter Hindi name" className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal" />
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
              <input value={form.applyLimit} onChange={(e) => setForm({ ...form, applyLimit: e.target.value })} placeholder="Enter apply limit" className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal" />
            </label>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.unlimitedViews} onChange={(e) => setForm({ ...form, unlimitedViews: e.target.checked })} className="h-4 w-4 accent-primary" />
            Unlimited Job Views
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
            <button type="submit" className="btn btn-solid cursor-pointer">Save</button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
