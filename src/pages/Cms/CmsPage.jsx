import { useState } from 'react';
import { Bold, Eye, Italic, Link2, List, Pencil, Plus, RotateCcw, Search, Trash2, Underline, Undo2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../../components/Badge';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import useDebounce from '../../hooks/useDebounce';

const INITIAL_PAGES = [
  { id: 1, title: 'About Us', slug: 'about-us', content: 'Private Job helps you find jobs and track applications across top employers and industries in India.', status: 'Active' },
  { id: 2, title: 'Privacy Policy', slug: 'privacy-policy', content: 'Learn how we collect, use and protect your personal information when you use Private Job.\n\n1. Information we collect\n• Your name, phone number and email address.\n• Your CV when a job requires one.\n\n2. How we use your information\nWe use your details to process applications and verify subscription payments.\n\n3. Your choices\nYou can update your profile in the app.', status: 'Active' },
  { id: 3, title: 'Terms & Conditions', slug: 'terms-conditions', content: 'Read the terms and conditions for using Private Job, including account, job application and service rules.', status: 'Active' },
  { id: 4, title: 'Refund Policy', slug: 'refund-policy', content: 'Know when you can request a refund for paid subscriptions and how the refund process works.', status: 'Active' },
  { id: 5, title: 'Cancellation Policy', slug: 'cancellation-policy', content: 'Learn how to cancel your subscription on Private Job and what happens to your access after cancellation.', status: 'Active' },
  { id: 6, title: 'Disclaimer', slug: 'disclaimer', content: 'This website provides job listings and career information for general guidance only.', status: 'Active' },
  { id: 7, title: 'Contact Us', slug: 'contact-us', content: 'Get in touch with the Private Job team for job-related queries, support or feedback.', status: 'Active' },
  { id: 8, title: 'Help & Support', slug: 'help-support', content: 'Find answers to common questions, get help with your account, applications and other Private Job services.', status: 'Active' },
];

export default function CmsPage() {
  const [pages, setPages] = useState(INITIAL_PAGES);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewPage, setViewPage] = useState(null);
  const [editModal, setEditModal] = useState({ open: false, editing: null });
  const [form, setForm] = useState({ title: '', slug: '', status: 'Active', content: '' });
  const debouncedQ = useDebounce(q, 250);

  const rows = pages.filter(
    (p) => p.title.toLowerCase().includes(debouncedQ.toLowerCase()) && (!statusFilter || p.status === statusFilter)
  );

  const openAdd = () => {
    setForm({ title: '', slug: '', status: 'Active', content: '' });
    setEditModal({ open: true, editing: null });
  };

  const openEdit = (p) => {
    setForm({ title: p.title, slug: p.slug, status: p.status, content: p.content });
    setEditModal({ open: true, editing: p });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const slug = form.slug.trim() || form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (editModal.editing) {
      setPages((prev) => prev.map((p) => (p.id === editModal.editing.id ? { ...p, ...form, slug } : p)));
      toast.success('Page updated');
    } else {
      setPages((prev) => [...prev, { id: prev.length + 1, ...form, slug }]);
      toast.success('Page added');
    }
    setEditModal({ open: false, editing: null });
  };

  const handleDelete = (p) => {
    setPages((prev) => prev.filter((item) => item.id !== p.id));
    toast.success(`${p.title} deleted`);
  };

  return (
    <section className="card space-y-5 rounded-xl shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">Page Management</h2>
        <button type="button" onClick={openAdd} className="btn btn-solid inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg px-4 text-sm font-bold">
          <Plus size={18} /> Add New Page
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-line/70 bg-page/70 p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm" placeholder="Search by page title" value={q} onChange={(e) => setQ(e.target.value)} />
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
          { label: 'S.No.', render: (r) => String(r.id).padStart(2, '0') },
          { label: 'Page Title', render: (r) => <b>{r.title}</b> },
          { label: 'Page Slug', key: 'slug' },
          { label: 'Content Preview', render: (r) => <p className="max-w-md truncate text-muted">{r.content}</p> },
          { label: 'Status', render: (r) => <Badge value={r.status} /> },
          {
            label: 'Action',
            render: (r) => (
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setViewPage(r)} className="cursor-pointer rounded-lg bg-info-light/80 p-2 text-info hover:bg-info hover:text-white"><Eye size={16} /></button>
                <button type="button" onClick={() => openEdit(r)} className="cursor-pointer rounded-lg bg-primary-light/70 p-2 text-primary hover:bg-primary hover:text-white"><Pencil size={16} /></button>
                <button type="button" onClick={() => handleDelete(r)} className="cursor-pointer rounded-lg bg-danger-light/80 p-2 text-danger hover:bg-danger hover:text-white"><Trash2 size={16} /></button>
              </div>
            ),
          },
        ]}
      />
      <p className="text-xs text-muted sm:text-sm">Showing 1–{rows.length} of {pages.length} pages</p>

      <Modal open={Boolean(viewPage)} onClose={() => setViewPage(null)} title="View Page Content" maxWidth="max-w-xl">
        {viewPage && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 rounded-lg bg-page/70 p-3 text-sm">
              <div><p className="text-xs text-muted">Page Title</p><b>{viewPage.title}</b></div>
              <div><p className="text-xs text-muted">Page Slug</p><b>{viewPage.slug}</b></div>
              <div><p className="text-xs text-muted">Status</p><Badge value={viewPage.status} /></div>
            </div>
            <div className="whitespace-pre-line rounded-xl border border-line bg-white p-4 text-sm leading-relaxed text-neutral-800">
              {viewPage.content}
            </div>
            <div className="flex justify-end gap-2 border-t border-line pt-3">
              <button type="button" onClick={() => setViewPage(null)} className="btn cursor-pointer">Close</button>
              <button
                type="button"
                onClick={() => {
                  const target = viewPage;
                  setViewPage(null);
                  openEdit(target);
                }}
                className="btn btn-solid inline-flex cursor-pointer items-center gap-1.5"
              >
                <Pencil size={14} /> Edit Page
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={editModal.open} onClose={() => setEditModal({ open: false, editing: null })} title={editModal.editing ? 'Edit Page' : 'Add New Page'} maxWidth="max-w-2xl">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block text-sm font-semibold">
              Page Title
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal" />
            </label>
            <label className="block text-sm font-semibold">
              Page Slug
              <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="privacy-policy" className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal" />
            </label>
            <label className="block text-sm font-semibold">
              Status
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal">
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>
          </div>
          <div>
            <p className="mb-1 text-sm font-semibold">Page Content</p>
            <div className="overflow-hidden rounded-lg border border-line">
              <div className="flex items-center gap-3 border-b border-line bg-page/70 px-3 py-2 text-neutral-700">
                <Undo2 size={14} className="cursor-pointer hover:text-primary" />
                <Bold size={14} className="cursor-pointer hover:text-primary" />
                <Italic size={14} className="cursor-pointer hover:text-primary" />
                <Underline size={14} className="cursor-pointer hover:text-primary" />
                <Link2 size={14} className="cursor-pointer hover:text-primary" />
                <List size={14} className="cursor-pointer hover:text-primary" />
              </div>
              <textarea required rows={7} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="w-full p-3 text-sm outline-none" />
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-line pt-3">
            <button type="button" onClick={() => setEditModal({ open: false, editing: null })} className="btn cursor-pointer">Cancel</button>
            <button type="submit" className="btn btn-solid cursor-pointer">Save Changes</button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
