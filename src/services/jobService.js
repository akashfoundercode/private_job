import apiClient, { getList, resolveAssetUrl } from './apiClient';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import { formatRange, isEnabled, formatDate, normalizeStatus, orNoData } from '../utils/formatters';

const mapJob = (j, i = 0) => ({
  id: j.id,
  title: orNoData(j.title_en || j.title),
  titleHi: orNoData(j.title_hi),
  company: orNoData(j.company_name_en || j.company_name || j.company),
  companyHi: orNoData(j.company_name_hi),
  companyLogo: resolveAssetUrl(j.logo || j.company_logo),
  categoryId: j.job_category_id ?? j.category_id ?? j.category?.id ?? j.job_category?.id ?? '',
  category: orNoData(j.category_name || j.job_category?.name || j.category?.name || (typeof j.category === 'string' ? j.category : '')),
  jobType: normalizeStatus(j.job_type || j.jobType),
  salary: j.salary ?? formatRange(j.salary_min, j.salary_max, true),
  salaryMin: j.salary_min ?? '',
  salaryMax: j.salary_max ?? '',
  experience: j.experience ?? formatRange(j.experience_min, j.experience_max),
  experienceMin: j.experience_min ?? '',
  experienceMax: j.experience_max ?? '',
  workingHours: orNoData(j.working_hours_en || j.working_hours),
  workingHoursHi: orNoData(j.working_hours_hi),
  qualification: orNoData(j.qualifications_en || j.qualification),
  qualificationHi: orNoData(j.qualifications_hi),
  skills: Array.isArray(j.skills)
    ? j.skills
    : typeof j.required_skills_en === 'string' && j.required_skills_en
      ? j.required_skills_en.split(',').map((s) => s.trim()).filter(Boolean)
      : [],
  skillsHi: j.required_skills_hi || '',
  aboutCompany: orNoData(j.about_company_en || j.about_company),
  aboutCompanyHi: orNoData(j.about_company_hi),
  description: orNoData(j.description_en || j.description),
  descriptionHi: orNoData(j.description_hi),
  responsibilities: orNoData(j.responsibilities_en || j.responsibilities),
  responsibilitiesHi: orNoData(j.responsibilities_hi),
  benefits: orNoData(j.benefits_en || j.benefits),
  benefitsHi: orNoData(j.benefits_hi),
  applications: j.applications_count ?? (Array.isArray(j.applications) ? j.applications.length : j.applications) ?? 'No data',
  cvRequired: isEnabled(j.is_cv_mandatory) || j.cvRequired === 'Yes' ? 'Yes' : 'No',
  postedDate: formatDate(j.created_at || j.posted_date),
  lastDate: formatDate(j.last_date_to_apply || j.last_date),
  rawLastDate: j.last_date_to_apply || j.last_date || '',
  status: j.status ? normalizeStatus(j.status) : 'No data',
});

export const getJobs = async (params) => {
  const rows = await getList(API_ENDPOINTS.JOBS.LIST, 'jobs', params);
  return rows.map(mapJob);
};

export const getJobById = async (id) => {
  const res = await apiClient.get(API_ENDPOINTS.JOBS.DETAIL(id));
  return mapJob(res?.data?.job || res?.data || res?.job || res || {});
};

export const updateJobStatus = (id, status) => {
  const body = new FormData();
  body.append('status', status.toLowerCase());
  return apiClient.patch(API_ENDPOINTS.JOBS.UPDATE(id), body, true);
};

const toFormData = (payload) => {
  const fd = new FormData();
  if (payload.categoryId) fd.append('job_category_id', String(payload.categoryId));
  fd.append('job_type', String(payload.jobType || 'full_time').toLowerCase().replace(/[\s-]+/g, '_'));
  fd.append('last_date_to_apply', payload.lastDate || '');
  fd.append('title_en', payload.title || '');
  fd.append('title_hi', payload.titleHi || '');
  fd.append('company_name_en', payload.company || '');
  fd.append('company_name_hi', payload.companyHi || '');
  fd.append('qualifications_en', payload.qualification || '');
  fd.append('qualifications_hi', payload.qualificationHi || '');
  fd.append('required_skills_en', Array.isArray(payload.skills) ? payload.skills.join(', ') : '');
  fd.append('required_skills_hi', payload.skillsHi || '');
  fd.append('about_company_en', payload.aboutCompany || '');
  fd.append('about_company_hi', payload.aboutCompanyHi || '');
  fd.append('description_en', payload.description || '');
  fd.append('description_hi', payload.descriptionHi || '');
  fd.append('responsibilities_en', payload.responsibilities || '');
  fd.append('responsibilities_hi', payload.responsibilitiesHi || '');
  fd.append('benefits_en', payload.benefits || '');
  fd.append('benefits_hi', payload.benefitsHi || '');
  fd.append('working_hours_en', payload.workingHours || '');
  fd.append('working_hours_hi', payload.workingHoursHi || '');
  if (payload.salaryMin !== undefined && payload.salaryMin !== '') fd.append('salary_min', String(payload.salaryMin));
  if (payload.salaryMax !== undefined && payload.salaryMax !== '') fd.append('salary_max', String(payload.salaryMax));
  if (payload.experienceMin !== undefined && payload.experienceMin !== '') fd.append('experience_min', String(payload.experienceMin));
  if (payload.experienceMax !== undefined && payload.experienceMax !== '') fd.append('experience_max', String(payload.experienceMax));
  fd.append('is_cv_mandatory', String(payload.cvRequired === 'Yes'));
  fd.append('status', String(payload.status || 'active').toLowerCase());
  if (payload.logoFile) fd.append('logo', payload.logoFile);
  return fd;
};

export const createJobApi = (payload) =>
  apiClient.post(API_ENDPOINTS.JOBS.CREATE, toFormData(payload), true);

export const updateJobApi = (id, payload) =>
  apiClient.patch(API_ENDPOINTS.JOBS.UPDATE(id), toFormData(payload), true);

export const deleteJobApi = (id) =>
  apiClient.delete(API_ENDPOINTS.JOBS.DELETE(id));
