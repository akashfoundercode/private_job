import { useState } from 'react';
import { ExternalLink, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../../components/Badge';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';

const INITIAL_BANNERS = [
  { id: 1, title: 'Unlock More Jobs', subtitle: 'Upgrade Now', gradient: 'from-[#800020] to-[#b3002d]', image: '', redirectType: 'Subscription', redirectLink: 'Subscription', order: 1, status: 'Active' },
  { id: 2, title: 'Tech Careers', subtitle: 'Flutter & React', gradient: 'from-[#1e3a8a] to-[#3b82f6]', image: '', redirectType: 'Job Details', redirectLink: 'Flutter Developer', order: 2, status: 'Active' },
  { id: 3, title: 'Resume Tips', subtitle: 'CV Guide', gradient: 'from-[#d97706] to-[#f59e0b]', image: '', redirectType: 'External Link', redirectLink: 'https://example.com/tips', order: 3, status: 'Active' },
  { id: 4, title: 'Freshers', subtitle: 'Jobs for Freshers', gradient: 'from-[#0f766e] to-[#14b8a6]', image: '', redirectType: 'None', redirectLink: 'None', order: 4, status: 'Inactive' },
];

const EMPTY_FORM = { title: '', image: '', redirectType: 'External Link', redirectLink: '', order: 1, status: 'Active' };

export default function BannersPage() {
  const [banners, setBanners] = useState(INITIAL_BANNERS);
  const [modal, setModal] = useState({ open: false, editing: null });
  const [form, setForm] = useState(EMPTY_FORM);

  const toggle = (id) => {
    setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, status: b.status === 'Active' ? 'Inactive' : 'Active' } : b)));
    toast.success('Banner status updated');
  };

  const remove = (id) => {
    setBanners((prev) => prev.filter((b) => b.id !== id));
    toast.success('Banner deleted');
  };

  const openAdd = () => {
    setForm({ ...EMPTY_FORM, order: banners.length + 1 });
    setModal({ open: true, editing: null });
  };

  const openEdit = (b) => {
    setForm({ title: b.title, image: b.image, redirectType: b.redirectType, redirectLink: b.redirectLink, order: b.order, status: b.status });
    setModal({ open: true, editing: b });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setForm((prev) => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (modal.editing) {
      setBanners((prev) => prev.map((b) => (b.id === modal.editing.id ? { ...b, ...form } : b)));
      toast.success('Banner updated');
    } else {
      setBanners((prev) => [...prev, { id: prev.length + 1, subtitle: 'Home Banner', gradient: 'from-sidebar to-primary', ...form }]);
      toast.success('Banner added');
    }
    setModal({ open: false, editing: null });
  };

  return (
    <section className="card space-y-5 rounded-xl shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">Home Screen Banners</h2>
          <span className="rounded-full bg-accent-light px-3 py-0.5 text-xs font-bold sm:text-sm">{banners.length}</span>
        </div>
        <button type="button" onClick={openAdd} className="btn btn-solid inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg px-4 text-sm font-bold">
          <Plus size={18} /> Add Banner
        </button>
      </div>

      <DataTable
        rows={banners}
        columns={[
          { label: 'S.No.', render: (r) => `${r.id}.` },
          {
            label: 'Banner Image',
            render: (r) =>
              r.image ? (
                <img src={r.image} alt={r.title} className="h-14 w-32 rounded-lg border border-line object-cover" />
              ) : (
                <div className={`flex h-14 w-32 items-center justify-center rounded-lg bg-gradient-to-r ${r.gradient} px-2 text-center text-xs font-bold text-white shadow-xs`}>
                  {r.title}
                </div>
              ),
          },
          { label: 'Banner Title', render: (r) => <b>{r.title}</b> },
          {
            label: 'Redirect Link',
            render: (r) =>
              r.redirectType === 'External Link' ? (
                <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
                  {r.redirectLink} <ExternalLink size={13} />
                </span>
              ) : (
                <div>
                  <p className="text-sm font-medium text-neutral-900">{r.redirectLink}</p>
                  {r.redirectType === 'Job Details' && <p className="text-xs text-muted">Job Details</p>}
                </div>
              ),
          },
          { label: 'Display Order', render: (r) => <span className="font-semibold">{r.order}</span> },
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
                    onClick={() => toggle(r.id)}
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
                <button type="button" onClick={() => remove(r.id)} className="cursor-pointer rounded-lg bg-danger-light/80 p-2 text-danger hover:bg-danger hover:text-white"><Trash2 size={16} /></button>
              </div>
            ),
          },
        ]}
      />
      <p className="text-xs text-muted sm:text-sm">Showing 1–{banners.length} of {banners.length} banners</p>

      <Modal open={modal.open} onClose={() => setModal({ open: false, editing: null })} title={modal.editing ? 'Edit Banner' : 'Add Banner'}>
        <form onSubmit={handleSave} className="space-y-4">
          <label className="block text-sm font-semibold">
            Banner Title
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Resume Tips" className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal" />
          </label>
          <div>
            <p className="text-sm font-semibold">Banner Image</p>
            <div className="mt-1.5 flex items-center gap-3">
              {form.image ? (
                <img src={form.image} alt="Banner" className="h-16 w-32 rounded-lg border border-line object-cover" />
              ) : (
                <div className="flex h-16 w-32 items-center justify-center rounded-lg bg-gradient-to-r from-sidebar to-primary px-2 text-center text-xs font-bold text-white">
                  {form.title || 'Preview'}
                </div>
              )}
              <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-primary/40 bg-white px-3 text-xs font-bold text-primary hover:bg-primary-light/40">
                <Upload size={14} /> {form.image ? 'Change Image' : 'Upload Image'}
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
          </div>
          <label className="block text-sm font-semibold">
            Redirect Type
            <select value={form.redirectType} onChange={(e) => setForm({ ...form, redirectType: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal">
              <option>External Link</option>
              <option>Subscription</option>
              <option>Job Details</option>
              <option>None</option>
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Redirect Link
            <input value={form.redirectLink} onChange={(e) => setForm({ ...form, redirectLink: e.target.value })} placeholder="https://example.com/tips" className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal" />
          </label>
          <div className="grid grid-cols-2 items-center gap-4">
            <label className="block text-sm font-semibold">
              Display Order
              <input type="number" min={1} value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal" />
            </label>
            <div>
              <p className="text-sm font-semibold">Status</p>
              <div className="mt-2 flex items-center gap-2.5">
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
            </div>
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
