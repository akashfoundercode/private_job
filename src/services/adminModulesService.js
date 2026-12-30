import apiClient, { getList, resolveAssetUrl } from './apiClient';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import { formatDateTime, formatRange, isEnabled, formatCurrency, formatDate, normalizeStatus, orNoData } from '../utils/formatters';

// Applications
export const getApplications = async (params) => {
  const rows = await getList(API_ENDPOINTS.APPLICATIONS.LIST, 'applications', params);
  return rows.map(mapApplication);
};

export const getApplication = async (id) => {
  const response = await apiClient.get(API_ENDPOINTS.APPLICATIONS.DETAIL(id));
  const data = response.data ?? response;
  return mapApplication({ ...data, ...data.application, id });
};

function mapApplication(a) {
  const job = a.job ?? a.job_details ?? {};
  const user = a.user ?? a.applicant ?? {};
  const cvUrl = resolveAssetUrl(a.cv_url || a.cv || a.cv_path || a.resume_url);
  const required = a.is_cv_mandatory ?? job.is_cv_mandatory;
  return {
    id: a.id ?? a.application_id,
    userId: a.user_id ?? a.applied_by?.user_id ?? user.id,
    jobId: a.job_id ?? job.id,
    name: orNoData(a.full_name || a.applicant_name || a.user_name || user.full_name || user.name),
    mobile: orNoData(a.mobile || a.user_mobile || user.mobile),
    email: orNoData(a.email || a.user_email || user.email),
    job: orNoData(a.job_title || a.title_en || job.title_en || job.title),
    company: orNoData(a.company_name || a.company_name_en || job.company_name_en || job.company_name),
    category: orNoData(a.category_name || job.category_name || job.category?.name || job.job_category?.name),
    salary: a.salary || formatRange(a.salary_min ?? job.salary_min, a.salary_max ?? job.salary_max, true),
    experience: a.experience || formatRange(a.experience_min ?? job.experience_min, a.experience_max ?? job.experience_max),
    jobType: normalizeStatus(a.job_type || job.job_type),
    date: formatDate(a.applied_at || a.created_at),
    cvRequired: required == null ? 'No data' : isEnabled(required) ? 'Yes' : 'No',
    hasCv: Boolean(cvUrl),
    cvUrl,
    age: orNoData(a.age),
    gender: normalizeStatus(a.gender),
    applyFor: normalizeStatus(a.apply_for),
    appliedBy: orNoData(a.applied_by?.full_name),
    qualification: orNoData(a.highest_qualification),
    english: normalizeStatus(a.english_proficiency),
    experienced: normalizeStatus(a.has_experience),
    photos: Array.isArray(a.photos) ? a.photos.map(resolveAssetUrl).filter(Boolean) : [],
    note: a.status_note,
    history: (a.status_history ?? []).map(item => ({
      status: normalizeStatus(item.status), date: formatDateTime(item.created_at), note: item.note,
    })),
    cvFile: orNoData(a.cv_filename || cvUrl.split('?')[0].split('/').pop()),
    status: normalizeStatus(a.status),
  };
}

export const updateApplicationStatusApi = (id, status, note = '') =>
  apiClient.patch(API_ENDPOINTS.APPLICATIONS.UPDATE_STATUS(id), {
    status: String(status).toLowerCase().replace(/\s+/g, '_'),
    note,
  });

// Subscription Plans
export const getPlans = async (params) => {
  const rows = await getList(API_ENDPOINTS.PLANS.LIST, 'plans', params);
  return rows.map((p, i) => ({
    id: p.id,
    name: orNoData(p.name),
    nameHi: orNoData(p.name_hi),
    type: normalizeStatus(p.type || 'paid'),
    price: formatCurrency(p.price),
    rawPrice: p.price ?? '',
    validity: p.validity_days ? `${p.validity_days} days` : 'Unlimited',
    validityDays: p.validity_days ?? '',
    viewLimit: isEnabled(p.is_unlimited_view) ? 'Unlimited' : String(p.job_view_limit ?? 'No data'),
    applyLimit: isEnabled(p.is_unlimited_apply) ? 'Unlimited' : String(p.job_apply_limit ?? 'No data'),
    unlimitedViews: isEnabled(p.is_unlimited_view),
    unlimitedApply: isEnabled(p.is_unlimited_apply),
    status: normalizeStatus(p.status),
  }));
};

export const createPlanApi = (payload) => apiClient.post(API_ENDPOINTS.PLANS.CREATE, payload);
export const updatePlanApi = (id, payload) => apiClient.patch(API_ENDPOINTS.PLANS.UPDATE(id), payload);

// Payment Verification / Purchases
export const getPayments = async (params) => {
  const rows = await getList(API_ENDPOINTS.PAYMENTS.LIST, 'purchases', params);
  return rows.map(mapPayment);
};

export const getPayment = async (id) => {
  if (!/^[1-9]\d*$/.test(String(id))) throw new Error('Invalid payment ID');
  const response = await apiClient.get(API_ENDPOINTS.PAYMENTS.DETAIL(id));
  const data = response.data ?? response;
  const purchase = data.purchase ?? data;
  if (purchase.id != null && String(purchase.id) !== String(id)) throw new Error('Payment ID mismatch');
  return mapPayment({ ...data, ...purchase, id: purchase.id ?? Number(id) });
};

const mapPayment = (p) => ({
    id: p.id ?? p.purchase_id,
    user: orNoData(p.user_full_name || p.user_name || p.user?.full_name || p.full_name),
    mobile: orNoData(p.user_mobile || p.user?.mobile || p.mobile),
    plan: orNoData(p.plan_name || p.plan?.name || (typeof p.plan === 'string' ? p.plan : '')),
    amount: formatCurrency(p.amount ?? p.price ?? p.plan?.price),
    utr: orNoData(p.utr_number || p.utr),
    screenshotUrl: resolveAssetUrl(p.payment_screenshot || p.screenshot_url || p.screenshot),
    submittedAt: formatDateTime(p.submitted_at || p.created_at),
    submittedOn: formatDate(p.submitted_at || p.created_at),
    status: normalizeStatus(p.status),
    userId: p.user_id,
    rawAmount: p.amount,
    verifiedAt: p.verified_at,
    startsAt: p.starts_at,
    expiresAt: p.expires_at,
    reason: p.admin_note || '',
});

export const updatePaymentStatusApi = async (id, status, adminNote) => {
  if (!/^[1-9]\d*$/.test(String(id))) throw new Error('Invalid payment ID');
  if (!['approved', 'rejected'].includes(status)) throw new Error('Invalid payment status');
  const note = adminNote?.trim();
  if (status === 'rejected' && !note) throw new Error('Please enter a rejection reason');
  const result = await apiClient.patch(API_ENDPOINTS.PAYMENTS.UPDATE(id), {
    status,
    admin_note: note || 'Payment verified',
  });
  if (result?.error) throw new Error(result.error);
  return result;
};

// Sliders (Banners)
export const getSliders = async (params) => {
  const rows = await getList(API_ENDPOINTS.SLIDERS.LIST, 'sliders', params);
  return rows.map((s, i) => ({
    id: s.id,
    title: orNoData(s.title),
    image: resolveAssetUrl(s.image || s.image_url),
    redirectType: s.link_url ? 'External Link' : 'None',
    redirectLink: orNoData(s.link_url),
    order: s.sort_order ?? i + 1,
    status: normalizeStatus(s.status),
  }));
};

export const createSliderApi = (formData) => apiClient.post(API_ENDPOINTS.SLIDERS.CREATE, formData, true);
export const updateSliderApi = (id, formData) => apiClient.patch(API_ENDPOINTS.SLIDERS.UPDATE(id), formData, true);
export const deleteSliderApi = (id) => apiClient.delete(API_ENDPOINTS.SLIDERS.DELETE(id));

// Notifications
export const getNotifications = async (params) => {
  const rows = await getList(API_ENDPOINTS.NOTIFICATIONS.LIST, 'notifications', params);
  return rows.map((n, i) => ({
    id: n.id ?? i + 1,
    title: orNoData(n.title),
    message: orNoData(n.message),
    sentTo: normalizeStatus(n.target || 'all'),
    totalUsers: orNoData(n.recipients ?? n.total_users ?? n.recipients_count ?? n.user_ids?.length),
    dateTime: formatDateTime(n.sent_at || n.created_at),
    readCount: orNoData(n.read_count),
  }));
};

export const sendNotificationApi = (payload) => apiClient.post(API_ENDPOINTS.NOTIFICATIONS.SEND, payload);

// Policies (CMS)
export const getPolicies = async () => {
  const rows = await getList(API_ENDPOINTS.POLICIES.LIST, 'policies');
  return rows.map((p, i) => ({
    id: p.id,
    title: orNoData(p.title_en || p.title),
    titleHi: p.title_hi ?? '',
    contentHi: p.content_hi ?? '',
    slug: orNoData(p.slug),
    content: orNoData(p.content_en || p.content),
    status: normalizeStatus(p.status),
  }));
};

export const createPolicyApi = (payload) => apiClient.post(API_ENDPOINTS.POLICIES.CREATE, payload);
export const updatePolicyApi = (id, payload) => apiClient.patch(API_ENDPOINTS.POLICIES.UPDATE(id), payload);

// Support Settings
export const getSupportSettings = async () => {
  const res = await apiClient.get(API_ENDPOINTS.SUPPORT.GET);
  const d = res?.data?.support ?? res?.support ?? res?.data ?? res ?? {};
  return {
    telegramLink: d.telegram_link || '',
    whatsappNumber: d.whatsapp_number || '',
  };
};

export const updateSupportSettingsApi = (payload) => apiClient.put(API_ENDPOINTS.SUPPORT.UPDATE, payload);

// People (Invited)
export const getPeople = async (params) => {
  const rows = await getList(API_ENDPOINTS.PEOPLE.LIST, 'people', params);
  return rows.map((p, i) => ({
    id: p.id ?? i + 1,
    invitedBy: orNoData(p.invited_by_name || p.user_name || p.user?.full_name),
    userMobile: orNoData(p.user_mobile || p.user?.mobile),
    contactName: orNoData(p.name),
    contactNumber: orNoData(p.phone || p.mobile),
    invitedDate: formatDate(p.created_at),
  }));
};
