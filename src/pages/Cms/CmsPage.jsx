import ActionButton from '../../components/ActionButton';
import usePendingAction from '../../hooks/usePendingAction';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bold, Eye, Italic, Link2, List, Pencil, Plus, RotateCcw, Search, Trash2, Underline, Undo2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../../components/Badge';
import DataTable from '../../components/DataTable';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';
import useDebounce from '../../hooks/useDebounce';
import { createPolicyApi, getPolicies, updatePolicyApi } from '../../services/adminModulesService';
import { NO_DATA } from '../../utils/formatters';

export default function CmsPage() {
  const action = usePendingAction();
  const queryClient = useQueryClient();
  const { data: pages = [], isLoading, isError } = useQuery({
    queryKey: ['policies'],
    queryFn: getPolicies,
    retry: false,
  });
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewPage, setViewPage] = useState(null);
  const [editModal, setEditModal] = useState({ open: false, editing: null });
  const [form, setForm] = useState({ title: '', titleHi: '', contentHi: '', slug: '', status: 'Active', content: '' });
  const debouncedQ = useDebounce(q, 250);

  const rows = pages.filter(
    (p) => p.title.toLowerCase().includes(debouncedQ.toLowerCase()) && (!statusFilter || p.status === statusFilter)
  );

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['policies'] });

  const openAdd = () => {
    setForm({ title: '', titleHi: '', contentHi: '', slug: '', status: 'Active', content: '' });
    setEditModal({ open: true, editing: null });
  };

  const openEdit = (p) => {
    setForm({
      titleHi: p.titleHi,
      contentHi: p.contentHi,
      title: p.title === NO_DATA ? '' : p.title,
      slug: p.slug === NO_DATA ? '' : p.slug,
      status: p.status === 'Inactive' ? 'Inactive' : 'Active',
      content: p.content === NO_DATA ? '' : p.content,
    });
    setEditModal({ open: true, editing: p });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const slug = form.slug.trim() || form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const payload = {
      slug,
      title_en: form.title,
      title_hi: form.titleHi,
      content_en: form.content,
      content_hi: form.contentHi,
      status: form.status.toLowerCase(),
    };
    try {
      if (editModal.editing) {
        await updatePolicyApi(editModal.editing.id, payload);
      } else {
        await createPolicyApi(payload);
      }
      await invalidate();
      toast.success(editModal.editing ? 'Page updated' : 'Page added');
      setEditModal({ open: false, editing: null });
    } catch (err) {
      toast.error(err.message || 'Failed to save page');
    }
  };

  const handleDelete = (p) => {
    toast(`Disable "${p.title}" via status toggle`);
  };

  if (isLoading) return <Loader label="Loading CMS pages…" />;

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
        rows={isError ? [] : rows}
        emptyMessage={isError ? 'Could not load records. Please retry.' : NO_DATA}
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
      <p className="text-xs text-muted sm:text-sm">Showing {rows.length} of {pages.length} pages</p>

      <Modal busy={action.pending} open={Boolean(viewPage)} onClose={() => setViewPage(null)} title="View Page Content" maxWidth="max-w-xl">
        {viewPage && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 rounded-lg bg-page/70 p-3 text-sm">
              <div><p className="text-xs text-muted">Page Title</p><b>{viewPage.title}</b></div>
              <div><p className="text-xs text-muted">Page Slug</p><b>{viewPage.slug}</b></div>
              <div><p className="text-xs text-muted">Status</p><Badge value={viewPage.status} /></div>
            </div>
            <div className="whitespace-pre-line rounded-xl border border-line bg-white p-4 text-sm leading-relaxed text-neutral-800">
              {viewPage.content}
              {viewPage.titleHi && <h3 className="mt-4 font-bold">{viewPage.titleHi}</h3>}
              {viewPage.contentHi}
            </div>
            <label className="block text-sm font-semibold">Hindi title
            <input value={form.titleHi} onChange={e => setForm({ ...form, titleHi: e.target.value })} className="mt-1 w-full rounded-lg border border-line p-3" />
          </label>
          <label className="block text-sm font-semibold">Hindi content
            <textarea rows={5} value={form.contentHi} onChange={e => setForm({ ...form, contentHi: e.target.value })} className="mt-1 w-full rounded-lg border border-line p-3" />
          </label>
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

      <Modal busy={action.pending} open={editModal.open} onClose={() => setEditModal({ open: false, editing: null })} title={editModal.editing ? 'Edit Page' : 'Add New Page'} maxWidth="max-w-2xl">
        <form onSubmit={action.submit(handleSave)} className="space-y-4">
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
          <label className="block text-sm font-semibold">Hindi title
            <input value={form.titleHi} onChange={e => setForm({ ...form, titleHi: e.target.value })} className="mt-1 w-full rounded-lg border border-line p-3" />
          </label>
          <label className="block text-sm font-semibold">Hindi content
            <textarea rows={5} value={form.contentHi} onChange={e => setForm({ ...form, contentHi: e.target.value })} className="mt-1 w-full rounded-lg border border-line p-3" />
          </label>
          <div className="flex justify-end gap-2 border-t border-line pt-3">
            <button type="button" onClick={() => setEditModal({ open: false, editing: null })} className="btn cursor-pointer">Cancel</button>
            <ActionButton pending={action.pending} label="Saving…" type="submit" className="btn btn-solid cursor-pointer">Save Changes</ActionButton>
          </div>
        </form>
      </Modal>
    </section>
  );
}
