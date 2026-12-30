import { useState } from 'react';
import { Download, Eye, FileText, RotateCcw, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import useDebounce from '../../hooks/useDebounce';
import usePagination from '../../hooks/usePagination';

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

const INITIAL_APPS = [
  { id: 1, name: 'Rahul Kumar', mobile: '98XXXX3210', email: 'rahul@example.com', job: 'Flutter Developer', company: 'Binmo Tech', category: 'IT & Software', salary: '₹6-10 LPA', experience: '2-4 Years', jobType: 'Full Time', date: '29 Dec 2026', hasCv: true, cvFile: 'Rahul_Kumar_CV.pdf', status: 'Shortlisted' },
  { id: 2, name: 'Priya Singh', mobile: '87XXXX4512', email: 'priya@example.com', job: 'Sales Executive', company: 'Bright Sales', category: 'Sales', salary: '₹3-5 LPA', experience: '1-3 Years', jobType: 'Full Time', date: '29 Dec 2026', hasCv: false, cvFile: '', status: 'Under Review' },
  { id: 3, name: 'Amit Verma', mobile: '99XXXX6734', email: 'amit@example.com', job: 'Accountant', company: 'FinEdge', category: 'Banking & Finance', salary: '₹4-6 LPA', experience: '2-5 Years', jobType: 'Full Time', date: '28 Dec 2026', hasCv: true, cvFile: 'Amit_Verma_CV.pdf', status: 'Applied' },
  { id: 4, name: 'Neha Sharma', mobile: '76XXXX1290', email: 'neha@example.com', job: 'React Developer', company: 'CodeAxis', category: 'IT & Software', salary: '₹5-9 LPA', experience: '2-4 Years', jobType: 'Remote', date: '28 Dec 2026', hasCv: true, cvFile: 'Neha_Sharma_CV.pdf', status: 'Interview Scheduled' },
  { id: 5, name: 'Ravi Gupta', mobile: '88XXXX2456', email: 'ravi@example.com', job: 'Support Executive', company: 'HelpDesk', category: 'Customer Support', salary: '₹2-4 LPA', experience: '0-2 Years', jobType: 'Full Time', date: '27 Dec 2026', hasCv: false, cvFile: '', status: 'Rejected' },
  { id: 6, name: 'Anjali Das', mobile: '91XXXX1345', email: 'anjali@example.com', job: 'Teacher', company: 'LearnHub', category: 'Education', salary: '₹3-6 LPA', experience: '1-4 Years', jobType: 'Part Time', date: '26 Dec 2026', hasCv: true, cvFile: 'Anjali_Das_CV.pdf', status: 'Selected' },
];

const getInitials = (name = '') =>
  name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

export default function ApplicationsPage() {
  const [apps, setApps] = useState(INITIAL_APPS);
  const [filters, setFilters] = useState({ q: '', job: '', category: '', status: '' });
  const [viewApp, setViewApp] = useState(null);
  const debouncedQ = useDebounce(filters.q, 250);

  const jobsList = [...new Set(apps.map((a) => a.job))];
  const categoriesList = [...new Set(apps.map((a) => a.category))];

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

  const updateStatus = (id, nextStatus) => {
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, status: nextStatus } : a)));
    if (viewApp?.id === id) setViewApp((prev) => ({ ...prev, status: nextStatus }));
    toast.success(`Status updated to ${nextStatus}`);
  };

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
          {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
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
        rows={paginatedItems}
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
                  <button type="button" aria-label="View CV" onClick={() => toast(`Previewing ${r.cvFile}`)} className="cursor-pointer hover:opacity-75">
                    <Eye size={16} />
                  </button>
                  <button type="button" aria-label="Download CV" onClick={() => toast.success(`Downloading ${r.cvFile}`)} className="cursor-pointer hover:opacity-75">
                    <Download size={16} />
                  </button>
                </div>
              ) : (
                <span className="italic text-muted">Not Required</span>
              ),
          },
          {
            label: 'Status',
            render: (r) => (
              <select
                value={r.status}
                onChange={(e) => updateStatus(r.id, e.target.value)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold outline-none ${STATUS_PILL[r.status] || 'bg-head'}`}
              >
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
                onClick={() => setViewApp(r)}
                className="cursor-pointer rounded-lg bg-primary-light/70 p-2 text-primary transition hover:bg-primary hover:text-white"
              >
                <Eye size={16} />
              </button>
            ),
          },
        ]}
      />
      <Pagination page={page} totalPages={totalPages} totalItems={totalItems} startIndex={startIndex} endIndex={endIndex} onPageChange={setPage} itemLabel="applications" />

      <Modal open={Boolean(viewApp)} onClose={() => setViewApp(null)} title="Application Details" maxWidth="max-w-4xl">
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
                      <button type="button" onClick={() => toast(`Previewing ${viewApp.cvFile}`)} className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-line bg-white px-2.5 py-1 text-xs font-semibold text-primary">
                        <Eye size={13} /> View CV
                      </button>
                      <button type="button" onClick={() => toast.success(`Downloading ${viewApp.cvFile}`)} className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-line bg-white px-2.5 py-1 text-xs font-semibold text-primary">
                        <Download size={13} /> Download
                      </button>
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
                  <div className="flex justify-between"><span className="font-semibold text-neutral-700">CV Required</span><span>{viewApp.hasCv ? 'Yes' : 'No'}</span></div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-line bg-white p-4 shadow-xs lg:col-span-5">
              <h4 className="text-base font-bold text-neutral-900">Application Status</h4>
              <p className="mt-2 text-xs font-semibold text-muted">Update Status</p>
              <div className="mt-2 space-y-1 rounded-xl border border-line p-2">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => updateStatus(viewApp.id, opt)}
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
