import ActionButton from '../../components/ActionButton';
import usePendingAction from '../../hooks/usePendingAction';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Bold, Briefcase, Building2, Calendar, CheckCircle2, Eye, FileCheck, IndianRupee,
  Italic, Layers, Link2, List, Pencil, Plus, RotateCcw, Search, ShieldAlert,
  Trash2, Underline, Undo2, Upload, Users, X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/DataTable';
import Badge from '../../components/Badge';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import useJobs from '../../hooks/useJobs';
import useCategories from '../../hooks/useCategories';
import useDebounce from '../../hooks/useDebounce';
import usePagination from '../../hooks/usePagination';
import { ROUTES } from '../../constants/routes';
import { NO_DATA } from '../../utils/formatters';

import { useQuery } from '@tanstack/react-query';
import { getApplications } from '../../services/adminModulesService';
import { getJobById } from '../../services/jobService';

const JOB_TYPES = ['Full Time', 'Part Time', 'Remote', 'Internship', 'Contract'];

const jobText = (job, field, lang = 'en') => {
  const en = job[field];
  const hi = job[field + 'Hi'];
  return (lang === 'hi' ? [hi, en] : [en, hi]).find(text => text && text !== NO_DATA) || NO_DATA;
};

const getInitials = (name = '') =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

const schema = z.object({
  category: z.string().min(1, 'Select category'),
  companyHi: z.string().optional(),
  qualificationHi: z.string().optional(),
  workingHoursHi: z.string().optional(),
  skillsHi: z.string().optional(),
  company: z.string().trim().min(2, 'Enter company name'),
  companyLogo: z.string().optional(),
  salaryMin: z.coerce.number().nonnegative(),
  salaryMax: z.coerce.number().nonnegative(),
  experienceMin: z.coerce.number().nonnegative(),
  experienceMax: z.coerce.number().nonnegative(),
  jobType: z.string().min(1, 'Select job type'),
  workingHours: z.string().trim().min(2, 'Enter working hours'),
  qualification: z.string().trim().min(2, 'Enter qualification'),
  skills: z.array(z.string()).min(1, 'Add at least one skill'),
  title: z.string().trim().min(2, 'Enter English job title'),
  aboutCompany: z.string().trim().min(4, 'Enter about company (English)'),
  description: z.string().trim().min(5, 'Enter job description (English)'),
  responsibilities: z.string().trim().min(4, 'Enter responsibilities (English)'),
  benefits: z.string().trim().min(3, 'Enter benefits (English)'),
  titleHi: z.string().trim().min(2, 'Enter Hindi job title'),
  aboutCompanyHi: z.string().trim().min(4, 'Enter about company (Hindi)'),
  descriptionHi: z.string().trim().min(5, 'Enter job description (Hindi)'),
  responsibilitiesHi: z.string().trim().min(4, 'Enter responsibilities (Hindi)'),
  benefitsHi: z.string().trim().min(3, 'Enter benefits (Hindi)'),
  lastDate: z.string().trim().min(2, 'Enter last date'),
  cvRequired: z.enum(['Yes', 'No']),
  status: z.enum(['Active', 'Inactive']),
});

const EMPTY_JOB = {
  category: '',
  company: '',
  companyLogo: '',
  salaryMin: '', salaryMax: '',
  experienceMin: '', experienceMax: '',
  jobType: JOB_TYPES[0],
  workingHours: '9:30 AM - 6:30 PM',
  qualification: '',
  skills: [],
  title: '',
  aboutCompany: '',
  description: '',
  responsibilities: '',
  benefits: '',
  titleHi: '',
  aboutCompanyHi: '',
  descriptionHi: '',
  responsibilitiesHi: '',
  benefitsHi: '',
  lastDate: '',
  cvRequired: 'Yes',
  status: 'Active',
};

const INITIAL_FILTERS = { q: '', category: '', jobType: '', status: '' };

const InfoTile = ({ icon: Icon, label, value }) => (
  <div className="flex items-center gap-3 rounded-xl border border-line/80 bg-white p-3 shadow-xs">
    <span className="rounded-lg bg-primary-light p-2 text-primary">
      <Icon size={16} />
    </span>
    <div className="min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="truncate text-sm font-bold text-neutral-900">{value}</p>
    </div>
  </div>
);

const compactFieldClass =
  'mt-1 h-9 w-full rounded-lg border border-line bg-white px-2.5 text-xs font-normal transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 sm:text-sm';

const compactAreaClass =
  'mt-1 w-full rounded-lg border border-line bg-white p-2 text-xs font-normal transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 sm:text-sm';

export default function JobsPage() {
  const action = usePendingAction();
  const navigate = useNavigate();
  const { jobs: jobList, isLoading, isError, addJob, updateJob, deleteJob, toggleJobStatus } = useJobs();
  const { data: applications } = useQuery({
    queryKey: ['applications'], queryFn: () => getApplications(), retry: false,
  });
  const counts = new Map();
  applications?.forEach(app => counts.set(app.jobId, (counts.get(app.jobId) ?? 0) + 1));
  const jobs = jobList.map(job => ({
    ...job, applications: applications ? counts.get(job.id) ?? 0 : job.applications,
  }));
  const { categories: apiCategories } = useCategories();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [viewJob, setViewJob] = useState(null);
  const [viewLang, setViewLang] = useState('en');
  const [formModal, setFormModal] = useState({ open: false, editing: null });
  const [logoFile, setLogoFile] = useState(null);
  const [contentLang, setContentLang] = useState('en');
  const [skillInput, setSkillInput] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const debouncedQuery = useDebounce(filters.q, 250);

  const categoryOptions = apiCategories;

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: EMPTY_JOB,
  });

  const companyLogo = watch('companyLogo');
  const skills = watch('skills') || [];
  const cvRequired = watch('cvRequired');
  const jobStatus = watch('status');
  const enValues = watch(['title', 'aboutCompany', 'description', 'responsibilities', 'benefits']);
  const hiValues = watch(['titleHi', 'aboutCompanyHi', 'descriptionHi', 'responsibilitiesHi', 'benefitsHi']);
  const isEnComplete = enValues.every((v) => String(v || '').trim().length > 0);
  const isHiComplete = hiValues.every((v) => String(v || '').trim().length > 0);

  const rows = jobs.map(job => job.category !== NO_DATA ? job : {
    ...job,
    category: categoryOptions.find(c => String(c.id) === String(job.categoryId))?.name ?? NO_DATA,
  }).filter((j) =>
    `${jobText(j, 'title')} ${jobText(j, 'company')} ${j.titleHi} ${j.companyHi}`.toLowerCase().includes(debouncedQuery.toLowerCase()) &&
    (!filters.category || j.category === filters.category) &&
    (!filters.jobType || j.jobType === filters.jobType) &&
    (!filters.status || j.status === filters.status)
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

  const setFilter = (key) => (e) => {
    setFilters({ ...filters, [key]: e.target.value });
    setPage(1);
  };

  const openAddModal = () => {
    setLogoFile(null);
    reset({ ...EMPTY_JOB, category: String(categoryOptions[0]?.id ?? '') });
    setSkillInput('');
    setContentLang('en');
    setFormModal({ open: true, editing: null });
  };

  const loadJob = async (row, open) => {
    try {
      const job = await getJobById(row.id);
      open({ ...row, ...Object.fromEntries(Object.entries(job).filter(([, value]) => value !== NO_DATA && value !== '')), id: row.id });
    } catch (error) {
      toast.error(error.message);
    }
  };

  const openEditModal = (job) => {
    setLogoFile(null);
    reset({
      ...EMPTY_JOB,
      ...Object.fromEntries(Object.entries(job).map(([key, value]) => [key, value === NO_DATA ? '' : value])),
      category: String(job.categoryId || categoryOptions.find(c => c.name === job.category)?.id || ''),
      lastDate: job.rawLastDate.slice(0, 10),
      skills: Array.isArray(job.skills) ? job.skills : [],
    });
    setSkillInput('');
    setContentLang('en');
    setFormModal({ open: true, editing: job });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Logo must be under 2 MB');
      return;
    }
    setLogoFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setValue('companyLogo', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed || skills.includes(trimmed)) return;
    setValue('skills', [...skills, trimmed], { shouldValidate: true });
    setSkillInput('');
  };

  const removeSkill = (skill) => {
    setValue('skills', skills.filter((s) => s !== skill), { shouldValidate: true });
  };

  const onSubmit = async (values) => {
    if (values.salaryMin > values.salaryMax || values.experienceMin > values.experienceMax) {
      return toast.error('Minimum cannot exceed maximum');
    }
    const payload = { ...values, categoryId: values.category, logoFile };
    const saved = formModal.editing ? await updateJob(formModal.editing.id, payload) : await addJob(payload);
    if (!saved) return;
    setFormModal({ open: false, editing: null });
  };

  const onInvalid = (formErrors) => {
    const hiFields = ['titleHi', 'aboutCompanyHi', 'descriptionHi', 'responsibilitiesHi', 'benefitsHi'];
    const enFields = ['title', 'aboutCompany', 'description', 'responsibilities', 'benefits'];
    if (enFields.some((k) => formErrors[k])) {
      setContentLang('en');
      toast.error('Please complete English job content fields');
    } else if (hiFields.some((k) => formErrors[k])) {
      setContentLang('hi');
      toast.error('Please complete Hindi (हिन्दी) job content fields');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (!await deleteJob(deleteTarget)) return;
    setDeleteTarget(null);
  };

  const selectFilter = (key, allLabel, options) => (
    <select
      className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm font-medium text-neutral-800 transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 sm:w-auto"
      value={filters[key]}
      onChange={setFilter(key)}
    >
      <option value="">{allLabel}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  const columns = [
    { label: 'S.No.', render: (j) => `${j.id}.` },
    {
      label: 'Job Details',
      render: (j) => (
        <div className="flex items-center gap-3">
          {j.companyLogo ? (
            <img
              src={j.companyLogo}
              alt={jobText(j, 'company')}
              className="h-10 w-10 shrink-0 rounded-xl border border-line object-cover"
            />
          ) : (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-xs font-extrabold text-primary ring-1 ring-primary/15">
              {getInitials(jobText(j, 'company'))}
            </span>
          )}
          <div className="min-w-0">
            <p className="whitespace-nowrap font-bold text-neutral-900">{jobText(j, 'title')}</p>
            <p className="text-xs font-medium text-muted">{jobText(j, 'company')} • {j.jobType}</p>
          </div>
        </div>
      ),
    },
    { label: 'Category', key: 'category' },
    { label: 'Salary', render: (j) => <span className="whitespace-nowrap font-semibold text-neutral-900">{j.salary}</span> },
    { label: 'Applications', render: (j) => <span className="font-semibold text-neutral-800">{j.applications}</span> },
    {
      label: 'CV Required',
      render: (j) => (
        <span
          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
            j.cvRequired === 'Yes' ? 'bg-primary-light text-primary' : 'bg-head text-neutral-700'
          }`}
        >
          {j.cvRequired}
        </span>
      ),
    },
    { label: 'Last Date', render: (j) => <span className="whitespace-nowrap">{j.lastDate}</span> },
    {
      label: 'Status',
      render: (j) => {
        const isActive = j.status === 'Active';
        return (
          <div className="flex items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              aria-label={`Toggle ${jobText(j, 'title')} status`}
              disabled={action.pending} onClick={() => action.run(() => toggleJobStatus(j), 'Updating job…')}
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
            <Badge value={j.status} />
          </div>
        );
      },
    },
    {
      label: 'Actions',
      render: (j) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`View ${jobText(j, 'title')}`}
            onClick={() => {
              setViewLang('en');
              action.run(() => loadJob(j, setViewJob), 'Loading job…');
            }}
            className="cursor-pointer rounded-lg bg-info-light/80 p-2 text-info transition hover:bg-info hover:text-white"
          >
            <Eye size={16} />
          </button>
          <button
            type="button"
            aria-label={`Edit ${jobText(j, 'title')}`}
            disabled={action.pending} onClick={() => action.run(() => loadJob(j, openEditModal), 'Loading job…')}
            className="cursor-pointer rounded-lg bg-primary-light/70 p-2 text-primary transition hover:bg-primary hover:text-white"
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            aria-label={`Delete ${jobText(j, 'title')}`}
            onClick={() => setDeleteTarget(j)}
            className="cursor-pointer rounded-lg bg-danger-light/80 p-2 text-danger transition hover:bg-danger hover:text-white"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  if (isLoading) return <Loader label="Loading jobs…" />;

  return (
    <section className="card space-y-5 rounded-xl shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">All Jobs</h2>
          <span className="rounded-full bg-accent-light px-3 py-0.5 text-xs font-bold text-neutral-900 sm:text-sm">
            {jobs.length}
          </span>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="btn btn-solid inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg px-4 text-sm font-bold shadow-sm shadow-primary/25 transition hover:bg-sidebar"
        >
          <Plus size={18} /> Add Job
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-line/70 bg-page/70 p-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:min-w-60 sm:flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            placeholder="Search by job title or company"
            value={filters.q}
            onChange={setFilter('q')}
          />
        </div>
        {selectFilter('category', 'All Categories', categoryOptions.map(c => c.name))}
        {selectFilter('jobType', 'All Job Types', JOB_TYPES)}
        {selectFilter('status', 'All Statuses', ['Active', 'Inactive'])}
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
        itemLabel="jobs"
      />

      <Modal
        busy={action.pending}
        open={Boolean(viewJob)}
        onClose={() => setViewJob(null)}
        title="Job Details"
        maxWidth="max-w-5xl"
      >
        {viewJob && (
          <div className="space-y-4">
            {/* Top Job Banner */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-page/50 p-4">
              <div className="flex items-center gap-3.5">
                {viewJob.companyLogo ? (
                  <img
                    src={viewJob.companyLogo}
                    alt={jobText(viewJob, 'company', viewLang)}
                    className="h-14 w-14 shrink-0 rounded-xl border border-line bg-white object-cover shadow-xs"
                  />
                ) : (
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary-light text-base font-extrabold text-primary">
                    {getInitials(viewJob.company)}
                  </span>
                )}
                <div>
                  <h4 className="text-xl font-bold text-neutral-900">{jobText(viewJob, 'title', viewLang)}</h4>
                  <p className="text-sm font-medium text-muted">{jobText(viewJob, 'company', viewLang)}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <Badge value={viewJob.status} />
                    <span className="rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-semibold text-primary">
                      {viewJob.category}
                    </span>
                    <span className="rounded-full bg-accent-light px-2.5 py-0.5 text-xs font-semibold text-neutral-900">
                      {viewJob.applications} Applications
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = viewJob;
                    setViewJob(null);
                    openEditModal(target);
                  }}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-primary/40 bg-white px-3.5 text-xs font-bold text-primary transition hover:bg-primary hover:text-white"
                >
                  <Pencil size={14} /> Edit Job
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewJob(null);
                    navigate(ROUTES.APPLICATIONS);
                  }}
                  className="btn btn-solid inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition hover:bg-sidebar"
                >
                  <Users size={14} /> View Applications
                </button>
              </div>
            </div>

            {/* Job Information */}
            <div className="rounded-xl border border-line bg-white p-4 shadow-xs">
              <h4 className="mb-3 border-l-4 border-primary pl-2.5 text-sm font-bold text-neutral-900">
                Job Information
              </h4>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase text-muted">Salary</p>
                  <p className="mt-0.5 text-sm font-bold text-neutral-900">{viewJob.salary}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-muted">Experience</p>
                  <p className="mt-0.5 text-sm font-bold text-neutral-900">{viewJob.experience || NO_DATA}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-muted">Job Type</p>
                  <p className="mt-0.5 text-sm font-bold text-neutral-900">{viewJob.jobType}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-muted">Working Hours</p>
                  <p className="mt-0.5 text-sm font-bold text-neutral-900">{jobText(viewJob, 'workingHours', viewLang)}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-muted">Posted Date</p>
                  <p className="mt-0.5 text-sm font-bold text-neutral-900">{viewJob.postedDate || NO_DATA}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-muted">Qualification</p>
                  <p className="mt-0.5 text-sm font-bold text-neutral-900">{jobText(viewJob, 'qualification', viewLang)}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-muted">Last Date to Apply</p>
                  <p className="mt-0.5 text-sm font-bold text-neutral-900">{viewJob.lastDate}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-muted">CV Mandatory</p>
                  <p className="mt-0.5 text-sm font-bold text-neutral-900">{viewJob.cvRequired}</p>
                </div>
              </div>
              {(viewJob.skills?.length > 0 || Boolean(viewJob.skillsHi)) && (
                <div className="mt-3 border-t border-line/70 pt-3">
                  <p className="mb-1.5 text-[11px] font-semibold uppercase text-muted">Required Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {((viewLang === 'hi' || !viewJob.skills.length) && viewJob.skillsHi ? viewJob.skillsHi.split(',') : viewJob.skills).map((skill) => (
                      <span key={skill} className="rounded-md bg-primary-light px-2.5 py-0.5 text-xs font-bold text-primary">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bilingual Content */}
            <div className="rounded-xl border border-line bg-white p-4 shadow-xs">
              <div className="mb-3 flex items-center gap-5 border-b border-line">
                {[
                  ['en', 'English'],
                  ['hi', 'हिन्दी'],
                ].map(([lang, label]) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setViewLang(lang)}
                    className={`-mb-px cursor-pointer pb-2 text-sm font-bold transition ${
                      viewLang === lang
                        ? 'border-b-2 border-primary text-primary'
                        : 'text-neutral-600 hover:text-primary'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-lg bg-page/60 p-3">
                  <p className="text-xs font-bold uppercase text-muted">About Company</p>
                  <p className="mt-1 text-neutral-800">
                    {jobText(viewJob, 'aboutCompany', viewLang)}
                  </p>
                </div>
                <div className="rounded-lg bg-page/60 p-3">
                  <p className="text-xs font-bold uppercase text-muted">Job Description</p>
                  <p className="mt-1 text-neutral-800">
                    {jobText(viewJob, 'description', viewLang)}
                  </p>
                </div>
                <div className="rounded-lg bg-page/60 p-3">
                  <p className="text-xs font-bold uppercase text-muted">Responsibilities</p>
                  <p className="mt-1 text-neutral-800">
                    {jobText(viewJob, 'responsibilities', viewLang)}
                  </p>
                </div>
                <div className="rounded-lg bg-page/60 p-3">
                  <p className="text-xs font-bold uppercase text-muted">Benefits</p>
                  <p className="mt-1 text-neutral-800">
                    {jobText(viewJob, 'benefits', viewLang)}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-line/80 pt-3">
              <button
                type="button"
                onClick={() => {
                  const target = viewJob;
                  setViewJob(null);
                  setDeleteTarget(target);
                }}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-danger/30 bg-danger-light px-4 text-xs font-bold text-danger transition hover:bg-danger hover:text-white"
              >
                <Trash2 size={14} /> Delete Job
              </button>
              <button
                type="button"
                onClick={() => setViewJob(null)}
                className="h-9 cursor-pointer rounded-lg border border-line bg-white px-5 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-100"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        busy={action.pending}
        open={formModal.open}
        onClose={() => setFormModal({ open: false, editing: null })}
        title={formModal.editing ? 'Edit Job' : 'Add Job'}
        maxWidth="max-w-6xl"
      >
        <form onSubmit={action.submit(handleSubmit(onSubmit, onInvalid))} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            {/* Left Column: Basic Information + Job Settings */}
            <div className="space-y-3 lg:col-span-4">
              <div className="space-y-3 rounded-xl border border-line bg-white p-4 shadow-xs">
                <h4 className="border-l-4 border-primary pl-2.5 text-sm font-bold text-neutral-900">
                  Basic Information
                </h4>

                <label className="block text-xs font-semibold text-neutral-800">
                  Job Category
                  <select {...register('category')} className={compactFieldClass}>
                    <option value="">Select category</option>
                    {categoryOptions.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </label>

                <div>
                  <p className="text-xs font-semibold text-neutral-800">Company Logo</p>
                  <div className="mt-1.5 flex items-center gap-3">
                    {companyLogo ? (
                      <img src={companyLogo} alt="Company logo" className="h-14 w-14 shrink-0 rounded-xl border border-line bg-page object-cover" />
                    ) : (
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-line bg-page text-primary">
                        <Building2 size={24} />
                      </span>
                    )}
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-primary/50 bg-white px-3 text-xs font-bold text-primary transition hover:bg-primary-light/40">
                          <Upload size={13} />
                          <span>{companyLogo ? 'Change Logo' : 'Upload Logo'}</span>
                          <input type="file" accept="image/jpeg,image/png" onChange={handleLogoUpload} className="hidden" />
                        </label>
                        {companyLogo && (
                          <button
                            type="button"
                            onClick={() => setValue('companyLogo', '')}
                            className="h-8 cursor-pointer rounded-lg border border-line px-2 text-xs font-semibold text-danger hover:bg-danger-light/40"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-muted">Allowed: JPG, PNG (Max 2 MB)</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <div className="grid grid-cols-[105px_1fr] items-center gap-2">
                    <span className="text-xs font-semibold text-neutral-800">Salary (₹)</span>
                    <div>
                      <div className="flex gap-2">
                        {['Min', 'Max'].map(bound => (
                          <input key={bound} type="number" min="0" required aria-label={`salary ${bound}`} placeholder={bound}
                            {...register(`salary${bound}`)} className={compactFieldClass} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-[105px_1fr] items-center gap-2">
                    <span className="text-xs font-semibold text-neutral-800">Experience (years)</span>
                    <div>
                      <div className="flex gap-2">
                        {['Min', 'Max'].map(bound => (
                          <input key={bound} type="number" min="0" required aria-label={`experience ${bound}`} placeholder={bound}
                            {...register(`experience${bound}`)} className={compactFieldClass} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-[105px_1fr] items-center gap-2">
                    <span className="text-xs font-semibold text-neutral-800">Job Type</span>
                    <select {...register('jobType')} className="h-9 w-full rounded-lg border border-line bg-white px-2.5 text-xs focus:border-primary focus:outline-none sm:text-sm">
                      {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-[105px_1fr] items-center gap-2">
                    <span className="text-xs font-semibold text-neutral-800">Working Hours</span>
                    <div>
                      <input {...register('workingHours')} placeholder="9:30 AM - 6:30 PM" className="h-9 w-full rounded-lg border border-line bg-white px-2.5 text-xs focus:border-primary focus:outline-none sm:text-sm" />
                      {errors.workingHours && <span className="block text-[11px] text-danger">{errors.workingHours.message}</span>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Job Settings */}
              <div className="space-y-3 rounded-xl border border-line bg-white p-4 shadow-xs">
                <h4 className="border-l-4 border-primary pl-2.5 text-sm font-bold text-neutral-900">
                  Job Settings
                </h4>
                <div className="space-y-2.5">
                  <div className="grid grid-cols-[115px_1fr] items-center gap-2">
                    <span className="text-xs font-semibold text-neutral-800">Last Date to Apply</span>
                    <div className="relative">
                      <Calendar size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
                      <input {...register('lastDate')} type="date" className="h-9 w-full rounded-lg border border-line bg-white pl-8 pr-2.5 text-xs focus:border-primary focus:outline-none sm:text-sm" />
                      {errors.lastDate && <span className="block text-[11px] text-danger">{errors.lastDate.message}</span>}
                    </div>
                  </div>
                  <div className="grid grid-cols-[115px_1fr] items-center gap-2">
                    <span className="text-xs font-semibold text-neutral-800">CV Mandatory</span>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={cvRequired === 'Yes'}
                        onClick={() => setValue('cvRequired', cvRequired === 'Yes' ? 'No' : 'Yes')}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                          cvRequired === 'Yes' ? 'bg-success' : 'bg-neutral-300'
                        }`}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${cvRequired === 'Yes' ? 'translate-x-6' : 'translate-x-1'}`} />
                      </button>
                      <span className="text-xs font-semibold text-neutral-800">{cvRequired}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-[115px_1fr] items-center gap-2">
                    <span className="text-xs font-semibold text-neutral-800">Job Status</span>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={jobStatus === 'Active'}
                        onClick={() => setValue('status', jobStatus === 'Active' ? 'Inactive' : 'Active')}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                          jobStatus === 'Active' ? 'bg-success' : 'bg-neutral-300'
                        }`}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${jobStatus === 'Active' ? 'translate-x-6' : 'translate-x-1'}`} />
                      </button>
                      <span className="text-xs font-semibold text-neutral-800">{jobStatus}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Job Content (English + Hindi) */}
            <div className="flex flex-col rounded-xl border border-line bg-white p-4 shadow-xs lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                <h4 className="border-l-4 border-primary pl-2.5 text-sm font-bold text-neutral-900">
                  Job Content
                </h4>
                <div className="flex items-center gap-4 border-b border-line">
                  <button
                    type="button"
                    onClick={() => setContentLang('en')}
                    className={`-mb-px inline-flex cursor-pointer items-center gap-1 pb-1.5 text-xs font-bold transition ${
                      contentLang === 'en' ? 'border-b-2 border-primary text-primary' : 'text-neutral-600 hover:text-primary'
                    }`}
                  >
                    <span>English</span>
                    {isEnComplete && <CheckCircle2 size={13} className="text-success" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setContentLang('hi')}
                    className={`-mb-px inline-flex cursor-pointer items-center gap-1 pb-1.5 text-xs font-bold transition ${
                      contentLang === 'hi' ? 'border-b-2 border-primary text-primary' : 'text-neutral-600 hover:text-primary'
                    }`}
                  >
                    <span>हिन्दी</span>
                    {isHiComplete && <CheckCircle2 size={13} className="text-success" />}
                  </button>
                </div>
              </div>

              <div className="mb-3 flex items-center gap-2 rounded-lg bg-success-light/60 px-3 py-1.5 text-xs font-medium text-success">
                <CheckCircle2 size={14} className="shrink-0" />
                <span>Complete both languages before publishing.</span>
              </div>

              <div className="mb-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {contentLang === 'en' ? (
                  <label className="block text-xs font-semibold text-neutral-800">
                    Job Title
                    <input {...register('title')} placeholder="Flutter Developer" className={compactFieldClass} />
                    {errors.title && <span className="mt-0.5 block text-[11px] font-normal text-danger">{errors.title.message}</span>}
                  </label>
                ) : (
                  <label className="block text-xs font-semibold text-neutral-800">
                    Job Title (हिंदी)
                    <input {...register('titleHi')} placeholder="फ्लटर डेवलपर" className={compactFieldClass} />
                    {errors.titleHi && <span className="mt-0.5 block text-[11px] font-normal text-danger">{errors.titleHi.message}</span>}
                  </label>
                )}
                <label className="block text-xs font-semibold text-neutral-800">
                  Company Name
                  <input {...register('company')} placeholder="Binmo Tech" className={compactFieldClass} />
                  {errors.company && <span className="mt-0.5 block text-[11px] font-normal text-danger">{errors.company.message}</span>}
                </label>
                <label className="block text-xs font-semibold text-neutral-800">
                  Qualification
                  <input {...register('qualification')} placeholder="B.Tech / B.E." className={compactFieldClass} />
                  {errors.qualification && <span className="mt-0.5 block text-[11px] font-normal text-danger">{errors.qualification.message}</span>}
                </label>
                <div>
                  <p className="text-xs font-semibold text-neutral-800">Required Skills</p>
                  <div className="mt-1 flex min-h-9 flex-wrap items-center gap-1.5 rounded-lg border border-line bg-white px-2 py-1 focus-within:border-primary">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 rounded-md bg-page px-2 py-0.5 text-xs font-semibold text-neutral-800"
                      >
                        {skill}
                        <button type="button" onClick={() => removeSkill(skill)} className="cursor-pointer text-muted hover:text-danger">
                          <X size={11} />
                        </button>
                      </span>
                    ))}
                    <input
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ',') {
                          e.preventDefault();
                          addSkill();
                        }
                      }}
                      placeholder={skills.length ? 'Add skill...' : 'Flutter, Dart, Firebase (Enter)'}
                      className="min-w-24 flex-1 text-xs outline-none"
                    />
                  </div>
                  {errors.skills && <span className="mt-0.5 block text-[11px] font-normal text-danger">{errors.skills.message}</span>}
                </div>
              </div>

              <div className={contentLang === 'en' ? 'space-y-2.5' : 'hidden'}>
                <label className="block text-xs font-semibold text-neutral-800">
                  About Company
                  <textarea {...register('aboutCompany')} rows={2} placeholder="Binmo Tech builds mobile and web applications." className={compactAreaClass} />
                  {errors.aboutCompany && <span className="mt-0.5 block text-[11px] font-normal text-danger">{errors.aboutCompany.message}</span>}
                </label>
                <div>
                  <span className="block text-xs font-semibold text-neutral-800">Job Description</span>
                  <div className="mt-1 overflow-hidden rounded-lg border border-line bg-white focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
                    <div className="flex items-center gap-3 border-b border-line bg-page/70 px-3 py-1.5 text-neutral-700">
                      <Bold size={14} className="cursor-pointer hover:text-primary" />
                      <Italic size={14} className="cursor-pointer hover:text-primary" />
                      <Underline size={14} className="cursor-pointer hover:text-primary" />
                      <List size={14} className="cursor-pointer hover:text-primary" />
                      <Link2 size={14} className="cursor-pointer hover:text-primary" />
                      <Undo2 size={14} className="cursor-pointer hover:text-primary" />
                    </div>
                    <textarea
                      {...register('description')}
                      rows={2}
                      placeholder="Build and maintain Flutter applications for Android and iOS."
                      className="w-full p-2 text-xs font-normal outline-none sm:text-sm"
                    />
                  </div>
                  {errors.description && <span className="mt-0.5 block text-[11px] font-normal text-danger">{errors.description.message}</span>}
                </div>
                <label className="block text-xs font-semibold text-neutral-800">
                  Responsibilities
                  <textarea {...register('responsibilities')} rows={2} placeholder="Integrate APIs, fix bugs and improve performance." className={compactAreaClass} />
                  {errors.responsibilities && <span className="mt-0.5 block text-[11px] font-normal text-danger">{errors.responsibilities.message}</span>}
                </label>
                <label className="block text-xs font-semibold text-neutral-800">
                  Benefits
                  <textarea {...register('benefits')} rows={2} placeholder="Health insurance, paid leave and performance bonus." className={compactAreaClass} />
                  {errors.benefits && <span className="mt-0.5 block text-[11px] font-normal text-danger">{errors.benefits.message}</span>}
                </label>
              </div>

              <div className={contentLang === 'hi' ? 'space-y-2.5' : 'hidden'}>
                {Object.entries({ companyHi: 'Company', qualificationHi: 'Qualifications', workingHoursHi: 'Working hours', skillsHi: 'Skills (comma separated)' }).map(([key, label]) => (
                  <label key={key} className="block text-xs font-semibold">{label} (Hindi)
                    <input {...register(key)} className={compactFieldClass} />
                  </label>
                ))}
                <label className="block text-xs font-semibold text-neutral-800">
                  About Company (हिंदी)
                  <textarea {...register('aboutCompanyHi')} rows={2} placeholder="बिनमो टेक मोबाइल और वेब एप्लिकेशन बनाती है।" className={compactAreaClass} />
                  {errors.aboutCompanyHi && <span className="mt-0.5 block text-[11px] font-normal text-danger">{errors.aboutCompanyHi.message}</span>}
                </label>
                <label className="block text-xs font-semibold text-neutral-800">
                  Job Description (हिंदी)
                  <textarea {...register('descriptionHi')} rows={2} placeholder="एंड्रॉइड और iOS के लिए फ्लटर ऐप बनाना और मेंटेन करना।" className={compactAreaClass} />
                  {errors.descriptionHi && <span className="mt-0.5 block text-[11px] font-normal text-danger">{errors.descriptionHi.message}</span>}
                </label>
                <label className="block text-xs font-semibold text-neutral-800">
                  Responsibilities (हिंदी)
                  <textarea {...register('responsibilitiesHi')} rows={2} placeholder="API इंटीग्रेशन, बग फिक्स करना और परफॉर्मेंस बेहतर बनाना।" className={compactAreaClass} />
                  {errors.responsibilitiesHi && <span className="mt-0.5 block text-[11px] font-normal text-danger">{errors.responsibilitiesHi.message}</span>}
                </label>
                <label className="block text-xs font-semibold text-neutral-800">
                  Benefits (हिंदी)
                  <textarea {...register('benefitsHi')} rows={2} placeholder="हेल्थ इंश्योरेंस, पेड लीव और परफॉर्मेंस बोनस।" className={compactAreaClass} />
                  {errors.benefitsHi && <span className="mt-0.5 block text-[11px] font-normal text-danger">{errors.benefitsHi.message}</span>}
                </label>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setFormModal({ open: false, editing: null })}
              className="h-9 cursor-pointer rounded-lg border border-primary/40 bg-white px-5 text-sm font-semibold text-primary transition hover:bg-primary-light/40"
            >
              Cancel
            </button>
            <ActionButton pending={action.pending} label={formModal.editing ? 'Saving…' : 'Publishing…'}
              type="submit"
              className="btn btn-solid h-9 cursor-pointer rounded-lg px-6 text-sm font-bold shadow-sm shadow-primary/25 transition hover:bg-sidebar"
            >
              {formModal.editing ? 'Save Changes' : 'Publish Job'}
            </ActionButton>
          </div>
        </form>
      </Modal>

      <Modal
        busy={action.pending}
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Job"
        subtitle="Please confirm this action"
      >
        {deleteTarget && (
          <div className="space-y-5">
            <div className="flex flex-col items-center text-center">
              <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-danger-light text-danger ring-8 ring-danger-light/40">
                <ShieldAlert size={26} />
              </span>
              <p className="text-base font-semibold text-neutral-900">
                Delete {deleteTarget.title}?
              </p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">
                {deleteTarget.company} • {deleteTarget.applications} applications received. This action cannot be undone.
              </p>
            </div>
            <div className="flex justify-end gap-2.5 border-t border-line/80 pt-4">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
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
