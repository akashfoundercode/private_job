import { BASE_URL } from '../constants/apiEndpoints';

const TOKEN_KEY = 'adminToken';

export const getAdminToken = () => localStorage.getItem(TOKEN_KEY) || '';
export const setAdminToken = (token) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
};
export const clearAdminToken = () => localStorage.removeItem(TOKEN_KEY);

export const resolveAssetUrl = (path) => {
  if (typeof path !== 'string' || !path) return '';
  if (path.startsWith('http') || path.startsWith('data:') || path.startsWith('blob:')) return path;
  return `${BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
};

const buildUrl = (endpoint, params) => {
  // Vercel forwards /api before the SPA fallback. Keep uploads on the API origin.
  const onVercel = globalThis.location?.hostname.endsWith('.vercel.app');
  const origin = onVercel ? globalThis.location.origin : BASE_URL;
  const url = new URL(`${origin}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        url.searchParams.set(k, String(v));
      }
    });
  }
  return url.toString();
};

const request = async (method, endpoint, { params, body, isFormData = false } = {}) => {
  const headers = {};
  const token = getAdminToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !isFormData) headers['Content-Type'] = 'application/json';

  const res = await fetch(buildUrl(endpoint, params), {
    method,
    headers,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  const data = await res.json().catch(() => {
    if (res.ok && res.status !== 204 && method === 'GET') {
      throw new Error('Expected a JSON response from the API');
    }
    return {};
  });
  if (!res.ok || data?.success === false) {
    throw new Error(data?.message || data?.error || `Request failed (${res.status})`);
  }
  return data;
};

const apiClient = {
  get: (endpoint, params) => request('GET', endpoint, { params }),
  post: (endpoint, body, isFormData = false) => request('POST', endpoint, { body, isFormData }),
  put: (endpoint, body, isFormData = false) => request('PUT', endpoint, { body, isFormData }),
  patch: (endpoint, body, isFormData = false) => request('PATCH', endpoint, { body, isFormData }),
  delete: (endpoint) => request('DELETE', endpoint),
};

export default apiClient;

// Tables filter and paginate locally, so follow server pagination when supplied.
export async function getList(endpoint, key, params = {}) {
  const result = [];
  for (let page = 1; ; page++) {
    const paginated = key !== 'plans' && key !== 'policies';
    const response = await apiClient.get(endpoint, paginated ? { limit: 10, page, ...params } : params);
    const data = response?.data ?? response;
    const alias = { categories: 'job_categories', plans: 'subscription_plans', purchases: 'subscription_purchases' }[key];
    const list = data?.[key] ?? response?.[key] ?? data?.[alias] ?? data;
    const rows = [list, list?.items, list?.rows, list?.data, list?.list, list?.results].find(Array.isArray);
    if (!rows) throw new Error(`Unexpected response for ${key}`);
    const meta = list.pagination ?? data.pagination ?? response.pagination ?? data.meta ?? data;
    if (page > 1 && (Number(meta.current_page ?? meta.page) < page ||
        (rows[0]?.id != null && result.some(row => row.id === rows[0].id)))) break;
    const idField = { users: 'user_id', jobs: 'job_id', categories: 'category_id', plans: 'plan_id',
      purchases: 'purchase_id', applications: 'application_id', policies: 'policy_id', sliders: 'slider_id' }[key];
    for (const row of rows) {
      const id = row.id ?? row[idField] ?? (key === 'categories' ? row.job_category_id : undefined);
      if (idField && (id == null || id === '')) throw new Error(`Missing record ID for ${key}`);
      result.push({ ...row, id });
    }
    const pages = meta.total_pages ?? meta.totalPages ?? meta.last_page;
    if (!paginated || params.page || params.limit || !rows.length ||
        !(pages != null ? page < Number(pages) : result.length < Number(meta.total))) break;
  }
  return result;
}
