import apiClient, { getList, resolveAssetUrl } from './apiClient';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import { formatCurrency, formatDate, normalizeStatus, orNoData } from '../utils/formatters';

const mapUser = (u, i = 0) => {
  const sub =
    (u.subscription_details && typeof u.subscription_details === 'object' ? u.subscription_details : null) ||
    (u.subscription && typeof u.subscription === 'object' ? u.subscription : {});
  const planName =
    u.subscription_plan?.name ||
    (typeof u.subscription_plan === 'string' && u.subscription_plan) ||
    u.plan_name ||
    sub.plan_name ||
    sub.plan?.name ||
    u.plan?.name ||
    (typeof u.plan === 'string' ? u.plan : '') ||
    'No data';
  const rawPrice = u.plan_price ?? sub.amount ?? sub.price ?? sub.plan?.price ?? u.plan?.price;
  const rawApplied = Array.isArray(u.applied_jobs)
    ? u.applied_jobs
    : u.applied_jobs?.items || u.appliedJobs || u.applications?.items || u.applications || [];
  const rawPayments = Array.isArray(u.payment_history)
    ? u.payment_history
    : u.payment_history?.items || u.payments || u.paymentHistory || u.subscription_purchases || [];
  const rawInvites = Array.isArray(u.added_people)
    ? u.added_people
    : u.added_people?.items || (Array.isArray(u.invited_people) ? u.invited_people : u.invited_people?.items) || u.people || u.invitedPeople || [];

  return {
    id: u.id,
    name: orNoData(u.full_name || u.name),
    username: orNoData(u.username),
    profileImg: resolveAssetUrl(u.profile_img || u.avatar || u.img),
    mobile: orNoData(u.mobile || u.phone),
    email: orNoData(u.email),
    dob: formatDate(u.dob),
    plan: planName,
    subscriptionStatus: normalizeStatus(u.subscription_status ?? sub.status ?? (typeof u.subscription === 'string' ? u.subscription : null)),
    planPrice: rawPrice !== undefined && rawPrice !== null && rawPrice !== '' ? formatCurrency(rawPrice) : planName === 'Free' ? '₹0' : '-',
    startDate: u.subscription_start || u.start_date || sub.starts_at || sub.start_date ? formatDate(u.subscription_start || u.start_date || sub.starts_at || sub.start_date) : '-',
    expiryDate:
      u.subscription_expires_at || u.subscription_expiry || u.expiry_date || sub.expires_at || sub.expiry_date || sub.end_date
        ? formatDate(u.subscription_expires_at || u.subscription_expiry || u.expiry_date || sub.expires_at || sub.expiry_date || sub.end_date)
        : '-',
    viewsRemaining: u.views_remaining ?? u.job_views_remaining ?? u.remaining_job_views ?? sub.views_remaining ?? sub.job_views_remaining ?? sub.remaining_views ?? 'No data',
    viewsTotal: u.views_total ?? u.job_view_limit ?? u.total_job_views ?? sub.views_total ?? sub.job_view_limit ?? sub.plan?.job_view_limit ?? 'No data',
    appsRemaining: u.apps_remaining ?? u.job_applies_remaining ?? u.job_applications_remaining ?? sub.apps_remaining ?? sub.job_applies_remaining ?? sub.remaining_applies ?? 'No data',
    appsTotal: u.apps_total ?? u.job_apply_limit ?? u.job_applications_limit ?? sub.apps_total ?? sub.job_apply_limit ?? sub.plan?.job_apply_limit ?? 'No data',
    jobs:
      typeof u.applied_jobs === 'number'
        ? u.applied_jobs
        : u.applied_jobs?.total ?? u.applied_jobs_count ?? u.jobs_count ?? u.applications_count ?? u.total_applied ?? (Array.isArray(rawApplied) ? rawApplied.length : 0),
    registeredAt: u.created_at,
    allottedJobs: sub.allotted_jobs,
    unlimitedViews: sub.is_unlimited_view,
    unlimitedApply: sub.is_unlimited_apply,
    date: formatDate(u.created_at || u.registered_on),
    status:
      u.is_active !== undefined && u.is_active !== null
        ? Boolean(Number(u.is_active))
          ? 'Active'
          : 'Blocked'
        : u.status
          ? String(u.status).toLowerCase() === 'active'
            ? 'Active'
            : 'Blocked'
          : 'No data',
    appliedJobsProvided: Array.isArray(u.applied_jobs) || Array.isArray(u.applied_jobs?.items) ||
      Array.isArray(u.applications) || Array.isArray(u.applications?.items),
    appliedJobs: Array.isArray(rawApplied)
      ? rawApplied.map((j, idx) => ({
          id: j.id ?? idx + 1,
          title: orNoData(j.job_title || j.title_en || j.title || j.job?.title_en || j.job?.title),
          company: orNoData(j.company_name || j.company_name_en || j.company || j.job?.company_name || j.job?.company_name_en || j.job?.company),
          appliedDate: formatDate(j.applied_at || j.created_at),
          hasCv: Boolean(j.cv_url || j.cv || j.hasCv),
          cvUrl: resolveAssetUrl(j.cv_url || j.cv || ''),
          status: normalizeStatus(j.status),
        }))
      : [],
    paymentHistory: Array.isArray(rawPayments)
      ? rawPayments.map((p, idx) => ({
          id: p.id ?? idx + 1,
          plan: orNoData(p.plan_name || p.plan?.name || (typeof p.plan === 'string' ? p.plan : '')),
          amount: formatCurrency(p.amount ?? p.price ?? p.plan?.price),
          utr: orNoData(p.utr_number || p.utr),
          screenshotUrl: resolveAssetUrl(p.payment_screenshot || p.screenshot || ''),
          submittedOn: formatDate(p.created_at || p.submitted_on),
          status: normalizeStatus(p.status),
        }))
      : [],
    invitedPeople: Array.isArray(rawInvites)
      ? rawInvites.map((inv, idx) => ({
          id: inv.id ?? idx + 1,
          name: orNoData(inv.name || inv.contact_name),
          mobile: orNoData(inv.phone || inv.mobile),
          invitedOn: formatDate(inv.created_at || inv.invited_on),
        }))
      : [],
  };
};

export const getUsers = async (params) => {
  const rows = await getList(API_ENDPOINTS.USERS.LIST, 'users', params);
  return rows.map(mapUser);
};

export const getUserById = async (id) => {
  const res = await apiClient.get(API_ENDPOINTS.USERS.DETAIL(id));
  const root = res?.data || res || {};
  const userObj = root?.personal_information || root?.user || root;
  return mapUser({
    ...root,
    ...userObj,
    id: userObj.id ?? userObj.user_id ?? id,
    applied_jobs: root.applied_jobs ?? root.applications ?? userObj.applied_jobs ?? userObj.applications,
    payment_history: userObj.payment_history || root.payment_history || root.payments || root.subscription_purchases,
    added_people: userObj.added_people || root.added_people || root.invited_people || root.people,
    subscription_details: userObj.subscription_details || root.subscription_details || userObj.subscription || root.subscription,
  });
};

export const toggleUserStatusApi = async (id) => {
  return apiClient.patch(API_ENDPOINTS.USERS.TOGGLE_STATUS(id));
};

// /api/people is scoped to the signed-in account. Admin profiles include added_people.
export async function getInvites(users, signal) {
  const results = [];
  let next = 0;
  async function loadProfiles() {
    while (next < users.length) {
      signal?.throwIfAborted();
      const user = users[next++];
      const profile = await getUserById(user.id);
      for (const person of profile.invitedPeople) {
        results.push({
          id: person.id,
          invitedBy: user.name,
          userMobile: user.mobile,
          contactName: person.name,
          contactNumber: person.mobile,
          invitedDate: person.invitedOn,
        });
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(3, users.length) }, loadProfiles));
  return results.sort((a, b) => b.id - a.id);
}
