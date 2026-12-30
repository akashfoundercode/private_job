import ActionButton from '../../components/ActionButton';
import usePendingAction from '../../hooks/usePendingAction';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Briefcase, Building2, Calculator, Factory, GraduationCap, Headphones,
  HeartPulse, Landmark, Laptop, Megaphone, Pencil, Plus, RotateCcw,
  Search, Shield, ShieldAlert, Store, Trash2, TrendingUp, Truck, Upload, Users, Utensils, X,
} from 'lucide-react';
import DataTable from '../../components/DataTable';
import Badge from '../../components/Badge';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import { categoryDeleteWarning } from '../../services/categoryService';
import useCategories from '../../hooks/useCategories';
import useDebounce from '../../hooks/useDebounce';
import usePagination from '../../hooks/usePagination';
import { NO_DATA } from '../../utils/formatters';

const ICON_OPTIONS = [
  { key: 'laptop', label: 'IT & Tech', Icon: Laptop },
  { key: 'trending', label: 'Sales & Growth', Icon: TrendingUp },
  { key: 'headphones', label: 'Support', Icon: Headphones },
  { key: 'factory', label: 'Manufacturing', Icon: Factory },
  { key: 'graduation', label: 'Education', Icon: GraduationCap },
  { key: 'landmark', label: 'Banking & Finance', Icon: Landmark },
  { key: 'heart', label: 'Healthcare', Icon: HeartPulse },
  { key: 'megaphone', label: 'Marketing', Icon: Megaphone },
  { key: 'truck', label: 'Logistics', Icon: Truck },
  { key: 'utensils', label: 'Hospitality', Icon: Utensils },
  { key: 'store', label: 'Retail', Icon: Store },
  { key: 'building', label: 'Real Estate', Icon: Building2 },
  { key: 'users', label: 'HR & People', Icon: Users },
  { key: 'calculator', label: 'Accounting', Icon: Calculator },
  { key: 'shield', label: 'Security', Icon: Shield },
  { key: 'briefcase', label: 'General', Icon: Briefcase },
];

const ICON_MAP = Object.fromEntries(ICON_OPTIONS.map((item) => [item.key, item.Icon]));

const schema = z.object({
  name: z.string().trim().min(2, 'Enter English category name'),
  nameHi: z.string().trim().min(2, 'Enter Hindi category name'),
  icon: z.string().min(1, 'Select an icon'),
  customIcon: z.string().optional(),
  status: z.enum(['Active', 'Inactive']),
});

const INITIAL_FILTERS = { q: '', status: '' };

export default function CategoriesPage() {
  const action = usePendingAction();
  const { categories, isLoading, isError, addCategory, updateCategory, deleteCategory, toggleCategoryStatus } = useCategories();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [formModal, setFormModal] = useState({ open: false, editing: null });
  const [logoFile, setLogoFile] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const deleteTarget = categories.find(category => category.id === deleteId);
  const deleteWarning = categoryDeleteWarning(deleteTarget);
  const debouncedQuery = useDebounce(filters.q, 250);

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', nameHi: '', icon: 'laptop', customIcon: '', status: 'Active' },
  });

  const selectedIcon = watch('icon');
  const customIcon = watch('customIcon');

  const rows = categories.filter((c) =>
    `${c.name} ${c.nameHi || ''}`.toLowerCase().includes(debouncedQuery.toLowerCase()) &&
    (!filters.status || c.status === filters.status)
  );

  const {
    page,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
    paginatedItems,
    setPage,
  } = usePagination(rows, 10);

  const openAddModal = () => {
    setLogoFile(null);
    reset({ name: '', nameHi: '', icon: 'laptop', customIcon: '', status: 'Active' });
    setFormModal({ open: true, editing: null });
  };

  const openEditModal = (category) => {
    setLogoFile(null);
    reset({
      name: category.name === NO_DATA ? '' : category.name,
      nameHi: category.nameHi === NO_DATA ? '' : category.nameHi || '',
      icon: category.icon || 'laptop',
      customIcon: category.customIcon || '',
      status: category.status === 'Inactive' ? 'Inactive' : 'Active',
    });
    setFormModal({ open: true, editing: category });
  };

  const handleIconUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setValue('customIcon', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = async (values) => {
    const payload = { ...values, logoFile };
    if (formModal.editing) {
      if (!await updateCategory(formModal.editing.id, payload)) return;
    } else {
      if (!await addCategory(payload)) return;
    }
    setFormModal({ open: false, editing: null });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleteWarning) return;
    if (!await deleteCategory(deleteTarget)) return;
    setDeleteId(null);
  };

  const columns = [
    { label: 'S.No.', render: (c) => `${c.id}.` },
    {
      label: 'Category Icon',
      render: (c) => {
        if (c.customIcon) {
          return (
            <img
              src={c.customIcon}
              alt={c.name}
              className="h-10 w-10 rounded-xl border border-line object-cover"
            />
          );
        }
        const Icon = ICON_MAP[c.icon] || Briefcase;
        return (
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary">
            <Icon size={20} />
          </span>
        );
      },
    },
    {
      label: 'Category Name',
      render: (c) => (
        <div>
          <p className="font-bold text-neutral-900">{c.name}</p>
          {c.nameHi && <p className="text-xs font-medium text-muted">{c.nameHi}</p>}
        </div>
      ),
    },
    { label: 'Total Jobs', render: (c) => <span className="font-semibold text-neutral-800">{c.totalJobs}</span> },
    {
      label: 'Status',
      render: (c) => {
        const isActive = c.status === 'Active';
        return (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              aria-label={`Toggle ${c.name} status`}
              disabled={action.pending} onClick={() => action.run(() => toggleCategoryStatus(c), 'Updating category…')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                isActive ? 'bg-success' : 'bg-neutral-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  isActive ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <Badge value={c.status} />
          </div>
        );
      },
    },
    {
      label: 'Actions',
      render: (c) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`Edit ${c.name}`}
            onClick={() => openEditModal(c)}
            className="cursor-pointer rounded-lg bg-primary-light/70 p-2 text-primary transition hover:bg-primary hover:text-white"
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            aria-label={`Delete ${c.name}`}
            onClick={() => setDeleteId(c.id)}
            className="cursor-pointer rounded-lg bg-danger-light/80 p-2 text-danger transition hover:bg-danger hover:text-white"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  if (isLoading) return <Loader label="Loading job categories…" />;

  return (
    <section className="card space-y-5 rounded-xl shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">All Categories</h2>
          <span className="rounded-full bg-accent-light px-3 py-0.5 text-xs font-bold text-neutral-900 sm:text-sm">
            {categories.length}
          </span>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="btn btn-solid inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg px-4 text-sm font-bold shadow-sm shadow-primary/25 transition hover:bg-sidebar"
        >
          <Plus size={18} /> Add Category
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-line/70 bg-page/70 p-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:min-w-64 sm:flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            placeholder="Search category (English / हिंदी)"
            value={filters.q}
            onChange={(e) => {
              setFilters({ ...filters, q: e.target.value });
              setPage(1);
            }}
          />
        </div>
        <select
          className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm font-medium text-neutral-800 transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 sm:w-auto"
          value={filters.status}
          onChange={(e) => {
            setFilters({ ...filters, status: e.target.value });
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
        <button
          type="button"
          className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-primary/40 bg-white px-4 text-sm font-semibold text-primary transition hover:bg-primary-light/50 sm:w-auto"
          onClick={() => {
            setFilters(INITIAL_FILTERS);
            setPage(1);
          }}
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      <DataTable columns={columns} rows={isError ? [] : paginatedItems} emptyMessage={isError ? 'Could not load records. Please retry.' : NO_DATA} />
      <Pagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={setPage}
        itemLabel="categories"
      />

      <Modal
        busy={action.pending}
        open={formModal.open}
        onClose={() => setFormModal({ open: false, editing: null })}
        title={formModal.editing ? 'Edit Category' : 'Add Category'}
        subtitle={formModal.editing ? 'Update category details in English & Hindi' : 'Create a new job category in English & Hindi'}
      >
        <form onSubmit={action.submit(handleSubmit(onSubmit))} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-neutral-800">
              Category Name (English)
              <input
                {...register('name')}
                placeholder="e.g. IT & Software"
                className="mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3 text-sm font-normal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
              {errors.name && <span className="mt-1 block text-xs font-normal text-danger">{errors.name.message}</span>}
            </label>
            <label className="block text-sm font-semibold text-neutral-800">
              Category Name (हिंदी)
              <input
                {...register('nameHi')}
                placeholder="जैसे: आईटी और सॉफ्टवेयर"
                className="mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3 text-sm font-normal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
              {errors.nameHi && <span className="mt-1 block text-xs font-normal text-danger">{errors.nameHi.message}</span>}
            </label>
          </div>

          <div className="space-y-2.5">
            <p className="text-sm font-semibold text-neutral-800">Upload Custom Icon</p>
            <div className="flex items-center gap-3">
              <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-primary/50 bg-primary-light/30 px-4 text-sm font-semibold text-primary transition hover:bg-primary-light/60">
                <Upload size={16} />
                <span>Upload Icon (PNG / SVG / WebP)</span>
                <input type="file" accept="image/*" onChange={handleIconUpload} className="hidden" />
              </label>
              {customIcon && (
                <div className="relative">
                  <img src={customIcon} alt="Uploaded icon" className="h-10 w-10 rounded-lg border border-line object-cover" />
                  <button
                    type="button"
                    aria-label="Remove uploaded icon"
                    onClick={() => setValue('customIcon', '')}
                    className="absolute -right-1.5 -top-1.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-danger text-white shadow"
                  >
                    <X size={12} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-sm font-semibold text-neutral-800">Or Choose Preset Icon</p>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {ICON_OPTIONS.map(({ key, label, Icon }) => (
                <button
                  key={key}
                  type="button"
                  title={label}
                  onClick={() => {
                    setValue('icon', key);
                    setValue('customIcon', '');
                  }}
                  className={`flex h-10 cursor-pointer items-center justify-center rounded-lg border transition ${
                    !customIcon && selectedIcon === key
                      ? 'border-primary bg-primary text-white shadow-xs'
                      : 'border-line bg-page text-neutral-700 hover:border-primary/40 hover:bg-primary-light/40 hover:text-primary'
                  }`}
                >
                  <Icon size={18} />
                </button>
              ))}
            </div>
          </div>

          <label className="block text-sm font-semibold text-neutral-800">
            Status
            <select
              {...register('status')}
              className="mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3 text-sm font-normal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>

          <div className="flex justify-end gap-2.5 border-t border-line/80 pt-4">
            <button
              type="button"
              onClick={() => setFormModal({ open: false, editing: null })}
              className="h-10 cursor-pointer rounded-lg border border-line bg-white px-5 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-100"
            >
              Cancel
            </button>
            <ActionButton pending={action.pending} label="Saving…"
              type="submit"
              className="btn btn-solid h-10 cursor-pointer rounded-lg px-5 text-sm font-bold shadow-sm shadow-primary/25 transition hover:bg-sidebar"
            >
              {formModal.editing ? 'Save Changes' : 'Add Category'}
            </ActionButton>
          </div>
        </form>
      </Modal>

      <Modal
        busy={action.pending}
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteId(null)}
        title={deleteWarning ? 'Cannot Delete Category' : 'Delete Category'}
      >
        {deleteWarning ? (
          <div className="space-y-5">
            <div role="alert" className="flex items-start gap-3">
              <ShieldAlert className="shrink-0 text-danger" size={24} />
              <p className="break-words text-sm leading-6 text-neutral-800">{deleteWarning}</p>
            </div>
            <div className="flex justify-end border-t border-line pt-4">
              <button type="button" className="btn btn-solid cursor-pointer" onClick={() => setDeleteId(null)}>
                Close
              </button>
            </div>
          </div>
        ) : deleteTarget && (
          <div className="space-y-5">
            <div className="flex flex-col items-center text-center">
              <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-danger-light text-danger ring-8 ring-danger-light/40">
                <ShieldAlert size={26} />
              </span>
              <p className="text-base font-semibold text-neutral-900">
                Delete {deleteTarget.name}?
              </p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">
                This action cannot be undone.
              </p>
            </div>
            <div className="flex justify-end gap-2.5 border-t border-line/80 pt-4">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="h-10 cursor-pointer rounded-lg border border-line bg-white px-5 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-100"
              >
                Cancel
              </button>
              <ActionButton pending={action.pending} label="Deleting…"
                type="button"
                onClick={() => action.run(handleConfirmDelete)}
                className="h-10 cursor-pointer rounded-lg bg-danger px-5 text-sm font-semibold text-white shadow-md shadow-danger/25 transition hover:opacity-90"
              >
                Yes, Delete
              </ActionButton>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
