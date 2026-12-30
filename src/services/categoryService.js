import apiClient, { getList, resolveAssetUrl } from './apiClient';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import { normalizeStatus, orNoData } from '../utils/formatters';

const mapCategory = (c, i = 0) => ({
  id: c.id,
  name: orNoData(c.name || c.name_en),
  nameHi: orNoData(c.name_hi),
  icon: c.icon || 'briefcase',
  customIcon: resolveAssetUrl(c.logo || c.icon_url || c.image),
  totalJobs: c.total_jobs ?? c.jobs_count ?? 'No data',
  status: c.status ? normalizeStatus(c.status) : 'No data',
});

export const getCategories = async (params) => {
  const rows = await getList(API_ENDPOINTS.CATEGORIES.LIST, 'categories', params);
  return rows.map(mapCategory);
};

const toFormData = (payload) => {
  const fd = new FormData();
  fd.append('name', payload.name);
  fd.append('name_hi', payload.nameHi || '');
  fd.append('status', String(payload.status || 'active').toLowerCase());
  if (payload.logoFile) fd.append('logo', payload.logoFile);
  return fd;
};

export const createCategoryApi = (payload) =>
  apiClient.post(API_ENDPOINTS.CATEGORIES.CREATE, toFormData(payload), true);

export const updateCategoryApi = (id, payload) =>
  apiClient.patch(API_ENDPOINTS.CATEGORIES.UPDATE(id), toFormData(payload), true);

export function categoryDeleteWarning(category) {
  if (!category) return '';
  const count = Number(category.totalJobs);
  if (!String(category.totalJobs ?? '').trim() || !Number.isSafeInteger(count) || count < 0) {
    return 'The job count could not be verified. Refresh the category list and try again.';
  }
  if (count === 0) return '';
  return `“${category.name}” contains ${count.toLocaleString('en-IN')} ${count === 1 ? 'job' : 'jobs'}. Move ${count === 1 ? 'this job' : 'these jobs'} to another category before deleting this one.`;
}

export async function deleteCategoryApi(category) {
  const warning = categoryDeleteWarning(category);
  if (warning) throw new Error(warning);
  return apiClient.delete(API_ENDPOINTS.CATEGORIES.DELETE(category.id));
}
