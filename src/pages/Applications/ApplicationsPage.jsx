import usePendingAction from '../../hooks/usePendingAction';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Eye, FileText, RotateCcw, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/DataTable';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import useDebounce from '../../hooks/useDebounce';
import usePagination from '../../hooks/usePagination';
import { getApplication, getApplications, updateApplicationStatusApi } from '../../services/adminModulesService';
import useJobs from '../../hooks/useJobs';
import { NO_DATA } from '../../utils/formatters';

const STATUS_OPTIONS = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Interview Completed',
  'Selected',
  'Rejected',
];

const STATUS_PILL = {
  Shortlisted: 'bg-success-light text-success',
  Selected: 'bg-success-light text-success',
  'Under Review': 'bg-info-light text-info',
  'Interview Scheduled': 'bg-accent-light text-neutral-900',
  'Interview Completed': 'bg-info-light text-info',
  Rejected: 'bg-danger-light text-danger',
  Applied: 'bg-head text-neutral-700',
};

const getInitials = (name = '') =>
  name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

export default function ApplicationsPage() {
  const action = usePendingAction();
  const queryClient = useQueryClient();
  const { data: applications = [], isLoading, isError } = useQuery({
    queryKey: ['applications'],
    queryFn: () => getApplications(),
    retry: false,
  });
  const { jobs } = useJobs();
  const byId = new Map(jobs.map(job => [job.id, job]));
  const apps = applications.map(app => {
    const job = byId.get(app.jobId);
    return job ? { ...app, category: job.category, salary: job.salary, experience: job.experience } : app;
  });
  const [filters, setFilters] = useState({ q: '', job: '', category: '', status: '' });
  const [selected, setSelected] = useState(null);
  const { data: detail, isError: detailError } = useQuery({
    queryKey: ['applications', selected?.id],
    queryFn: () => getApplication(selected.id),
    enabled: selected?.id != null,
    retry: false,
  });
  const selectedJob = byId.get(selected?.jobId);
  const viewApp = selected && {
    ...selected,
    ...(selectedJob && { category: selectedJob.category, salary: selectedJob.salary, experience: selectedJob.experience }),
    ...Object.fromEntries(Object.entries(detail ?? {}).filter(([, value]) => value != null && value !== NO_DATA && value !== '')),
    hasCv: Boolean(detail?.cvUrl || selected.cvUrl),
  };
  const debouncedQ = useDebounce(filters.q, 250);

  const jobsList = [...new Set(apps.map((a) => a.job).filter((v) => v && v !== NO_DATA))];
  const categoriesList = [...new Set(apps.map((a) => a.category).filter((v) => v && v !== NO_DATA))];

  const rows = apps.filter(
    (a) =>
      `${a.name} ${a.mobile}`.toLowerCase().includes(debouncedQ.toLowerCase()) &&
      (!filters.job || a.job === filters.job) &&
      (!filters.category || a.category === filters.category) &&
      (!filters.status || a.status === filters.status)
  );

  const { page, totalPages, totalItems, startIndex, endIndex, paginatedItems, setPage } = usePagination(rows, 10);

  const setFilter = (key) => (e) => {
    setFilters({ ...filters, [key]: e.target.value });
    setPage(1);
  };

  const updateStatus = async (id, nextStatus) => {
    try {
      await updateApplicationStatusApi(id, nextStatus);
      await queryClient.invalidateQueries({ queryKey: ['applications'] });
      if (viewApp?.id === id) setSelected((prev) => ({ ...prev, status: nextStatus }));
      toast.success(`Status updated to ${nextStatus}`);
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  if (isLoading) return <Loader label="Loading applications…" />;

  return (
    <section className="card space-y-5 rounded-xl shadow-xs">
      <div className="flex flex-wrap items-center gap-2.5">
        <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">All Applications</h2>
        <span className="rounded-full bg-accent-light px-3 py-0.5 text-xs font-bold text-neutral-900 sm:text-sm">
          {apps.length}
        </span>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-line/70 bg-page/70 p-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:min-w-56 sm:flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm focus:border-primary focus:outline-none"
            placeholder="Search name or mobile"
            value={filters.q}
            onChange={setFilter('q')}
          />
        </div>
        <select className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm font-medium sm:w-auto" value={filters.job} onChange={setFilter('job')}>
          <option value="">All Jobs</option>
          {jobsList.map((j) => <option key={j}>{j}</option>)}
        </select>
        <select className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm font-medium sm:w-auto" value={filters.category} onChange={setFilter('category')}>
          <option value="">All Categories</option>
          {categoriesList.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm font-medium sm:w-auto" value={filters.status} onChange={setFilter('status')}>
          <option value="">All Statuses</option>
          {[...new Set([...STATUS_OPTIONS, ...apps.map(a => a.status)])].map((s) => <option key={s}>{s}</option>)}
        </select>
        <button
          type="button"
          onClick={() => { setFilters({ q: '', job: '', category: '', status: '' }); setPage(1); }}
          className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-primary/40 bg-white px-4 text-sm font-semibold text-primary hover:bg-primary-light/50 sm:w-auto"
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      <DataTable
        rows={isError ? [] : paginatedItems}
        emptyMessage={isError ? 'Could not load records. Please retry.' : NO_DATA}
        columns={[
          { label: 'S.No.', render: (r) => `${r.id}.` },
          {
            label: 'Applicant',
            render: (r) => (
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-bold text-primary">
                  {getInitials(r.name)}
                </span>
                <b className="whitespace-nowrap">{r.name}</b>
              </div>
            ),
          },
          { label: 'Mobile Number', key: 'mobile' },
          { label: 'Job Title', key: 'job' },
          { label: 'Company Name', key: 'company' },
          { label: 'Applied Date', render: (r) => <span className="whitespace-nowrap">{r.date}</span> },
          {
            label: 'CV',
            render: (r) =>
              r.hasCv ? (
                <div className="flex items-center gap-2 text-primary">
                  <a aria-label="View CV" href={r.cvUrl} target="_blank" rel="noreferrer" className="cursor-pointer hover:opacity-75">
                    <Eye size={16} />
                  </a>
                  <a aria-label="Download CV" download={r.cvFile} href={r.cvUrl} target="_blank" rel="noreferrer" className="cursor-pointer hover:opacity-75">
                    <Download size={16} />
                  </a>
                </div>
              ) : (
                <span className="italic text-muted">{r.cvRequired === 'No' ? 'Not required' : 'Not attached'}</span>
              ),
          },
          {
            label: 'Status',
            render: (r) => (
              <select
                value={r.status}
                disabled={action.pending}
                onChange={(e) => action.run(() => updateStatus(r.id, e.target.value), 'Updating status…')}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold outline-none ${STATUS_PILL[r.status] || 'bg-head'}`}
              >
                {!STATUS_OPTIONS.includes(r.status) && <option disabled value={r.status}>{r.status}</option>}
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s} className="bg-white text-neutral-900">{s}</option>
                ))}
              </select>
            ),
          },
          {
            label: 'Action',
            render: (r) => (
              <button
                type="button"
                aria-label={`View ${r.name} application`}
                onClick={() => setSelected(r)}
                className="cursor-pointer rounded-lg bg-primary-light/70 p-2 text-primary transition hover:bg-primary hover:text-white"
              >
                <Eye size={16} />
              </button>
            ),
          },
        ]}
      />
      <Pagination page={page} totalPages={totalPages} totalItems={totalItems} startIndex={startIndex} endIndex={endIndex} onPageChange={setPage} itemLabel="applications" />

      <Modal busy={action.pending} open={Boolean(viewApp)} onClose={() => setSelected(null)} title="Application Details" maxWidth="max-w-4xl">
        {detailError && <p role="alert">Could not load full details. Showing list data.</p>}
        {viewApp && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="rounded-xl border border-line bg-white p-4 shadow-xs">
                <h4 className="mb-3 text-base font-bold text-neutral-900">Applicant Information</h4>
                <div className="flex items-center gap-3.5 pb-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                    {getInitials(viewApp.name)}
                  </span>
                  <p className="text-lg font-bold text-neutral-900">{viewApp.name}</p>
                </div>
                <div className="space-y-2 border-t border-line/70 pt-3 text-sm">
                  <div className="flex justify-between"><span className="font-semibold text-neutral-700">Mobile Number</span><span>{viewApp.mobile}</span></div>
                  <div className="flex justify-between"><span className="font-semibold text-neutral-700">Email Address</span><span>{viewApp.email}</span></div>
                  {Object.entries({
                    'Applied by': viewApp.appliedBy, 'Applying for': viewApp.applyFor, Age: viewApp.age,
                    Gender: viewApp.gender, Qualification: viewApp.qualification, English: viewApp.english,
                    'Has experience': viewApp.experienced,
                  }).map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-3"><b>{label}</b><span>{value}</span></div>
                  ))}
                  <div className="flex flex-wrap gap-2">
                    {viewApp.photos.map((src, index) => (
                      <a key={src} href={src} target="_blank" rel="noreferrer">
                        <img src={src} className="h-16 w-16 rounded object-cover" alt={`Applicant photo ${index + 1}`} />
                      </a>
                    ))}
                  </div>
                  <div className="flex justify-between"><span className="font-semibold text-neutral-700">Applied Date</span><span>{viewApp.date}</span></div>
                </div>
                {viewApp.hasCv && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-page/60 p-2.5">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <span className="rounded bg-danger px-1.5 py-0.5 text-[10px] font-bold text-white">PDF</span>
                      <FileText size={15} className="text-muted" />
                      <span>{viewApp.cvFile}</span>
                    </div>
                    <div className="flex gap-2">
                      <a href={viewApp.cvUrl} target="_blank" rel="noreferrer" className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-line bg-white px-2.5 py-1 text-xs font-semibold text-primary">
                        <Eye size={13} /> View CV
                      </a>
                      <a download={viewApp.cvFile} href={viewApp.cvUrl} target="_blank" rel="noreferrer" className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-line bg-white px-2.5 py-1 text-xs font-semibold text-primary">
                        <Download size={13} /> Download
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-line bg-white p-4 shadow-xs">
                <h4 className="mb-3 text-base font-bold text-neutral-900">Job Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="font-semibold text-neutral-700">Job Title</span><b>{viewApp.job}</b></div>
                  <div className="flex justify-between"><span className="font-semibold text-neutral-700">Company</span><span>{viewApp.company}</span></div>
                  <div className="flex justify-between"><span className="font-semibold text-neutral-700">Category</span><span>{viewApp.category}</span></div>
                  <div className="flex justify-between"><span className="font-semibold text-neutral-700">Salary</span><span>{viewApp.salary}</span></div>
                  <div className="flex justify-between"><span className="font-semibold text-neutral-700">Experience</span><span>{viewApp.experience}</span></div>
                  <div className="flex justify-between"><span className="font-semibold text-neutral-700">Job Type</span><span>{viewApp.jobType}</span></div>
                  <div className="flex justify-between"><span className="font-semibold text-neutral-700">CV Required</span><span>{viewApp.cvRequired}</span></div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-line bg-white p-4 shadow-xs lg:col-span-5">
              <h4 className="text-base font-bold text-neutral-900">Application Status</h4>
              <p className="text-sm">{viewApp.status} {viewApp.note}</p>
              {viewApp.history.map((entry, index) => (
                <p className="mt-2 text-xs" key={index}>{entry.date} · {entry.status} {entry.note}</p>
              ))}
              <p className="mt-2 text-xs font-semibold text-muted">Update Status</p>
              <div className="mt-2 space-y-1 rounded-xl border border-line p-2">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={action.pending} onClick={() => action.run(() => updateStatus(viewApp.id, opt), 'Updating status…')}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-semibold transition ${
                      viewApp.status === opt
                        ? 'bg-primary-light text-primary'
                        : opt === 'Rejected'
                          ? 'text-danger hover:bg-danger-light/40'
                          : 'text-neutral-800 hover:bg-page'
                    }`}
                  >
                    <span>{opt}</span>
                    {viewApp.status === opt && <span>✓</span>}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
