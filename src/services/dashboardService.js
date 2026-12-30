import apiClient from './apiClient';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import { formatCurrency, formatDate, formatNumber, normalizeStatus, orNoData } from '../utils/formatters';

export const getDashboardData = async () => {
  const res = await apiClient.get(API_ENDPOINTS.DASHBOARD.GET);
  const d = res?.data || res || {};

  const stats = d.stats || d.counts || {};
  const rawUserChart =
    d.user_registrations ||
    d.userRegistrations ||
    d.charts?.user_registrations ||
    d.registrations_chart ||
    d.chart_data ||
    d.monthly_stats ||
    d.chartData;
  const rawRevenueChart =
    d.revenue_overview ||
    d.revenueOverview ||
    d.charts?.revenue_overview ||
    d.revenue_chart ||
    d.chart_data ||
    d.monthly_stats ||
    d.chartData;

  const rawTotalUsers = stats.total_users ?? d.total_users ?? d.totalUsers;
  const rawTotalRevenue = stats.total_revenue ?? d.total_revenue ?? d.totalRevenue;
  const userRegistrations =
    Array.isArray(rawUserChart) && rawUserChart.length
      ? rawUserChart.map((item) => ({
          m: orNoData(item.month || item.label || item.m || item.date || item.month_name),
          users: Number(item.users ?? item.count ?? item.total ?? item.registrations ?? item.value ?? 0),
        }))
      : [];

  const revenueOverview =
    Array.isArray(rawRevenueChart) && rawRevenueChart.length
      ? rawRevenueChart.map((item) => ({
          m: orNoData(item.month || item.label || item.m || item.date || item.month_name),
          revenue: Number(item.revenue ?? item.amount ?? item.total ?? item.value ?? 0),
        }))
      : [];

  return {
    totalUsers: formatNumber(rawTotalUsers),
    totalJobs: formatNumber(stats.total_jobs ?? d.total_jobs ?? d.totalJobs),
    totalApplications: formatNumber(stats.total_applications ?? d.total_applications ?? d.totalApplications),
    activeSubscriptions: formatNumber(stats.active_subscriptions ?? d.active_subscriptions ?? d.activeSubscriptions),
    pendingPayments: formatNumber(stats.pending_payments ?? d.pending_payments ?? d.pendingPayments),
    totalRevenue: formatCurrency(rawTotalRevenue),
    userRegistrations,
    revenueOverview,
    recentApplications: Array.isArray(d.recent_applications || d.recentApplications || d.applications)
      ? (d.recent_applications || d.recentApplications || d.applications).map((a, i) => ({
          id: a.id ?? i + 1,
          name: orNoData(a.applicant || a.applicant_name || a.full_name || a.name || a.user?.full_name),
          job: orNoData(a.job_title || a.title || a.job?.title_en || a.job?.title),
          status: normalizeStatus(a.status),
        }))
      : [],
    pendingPaymentsList: Array.isArray(
      d.pending_payment_requests || d.pending_payments_list || d.pendingPaymentsList || d.pending_purchases || d.pending_requests || d.recent_payments
    )
      ? (d.pending_payment_requests || d.pending_payments_list || d.pendingPaymentsList || d.pending_purchases || d.pending_requests || d.recent_payments).filter(p => p.id != null).map(p => ({
          id: p.id,
          name: orNoData(typeof p.user === 'string' ? p.user : p.user_name || p.full_name || p.user?.full_name || p.name),
          plan: orNoData(p.plan_name || p.plan?.name || (typeof p.plan === 'string' ? p.plan : '')),
          amount: formatCurrency(p.amount ?? p.price ?? p.plan?.price),
          submittedOn: formatDate(p.created_at),
        }))
      : [],
  };
};

// The dashboard endpoint returns totals only. Group dated records from the lists.
export function monthlySeries(records, metric) {
  const totals = new Map();
  const revenue = metric === 'revenue';
  for (const record of records) {
    if (revenue && record.status !== 'Approved') continue;
    const value = revenue ? Number(record.rawAmount) : 1;
    const timestamp = revenue ? record.verifiedAt || record.startsAt : record.registeredAt;
    if (!timestamp || !Number.isFinite(value)) continue;
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) continue;
    const month = new Date(date.getFullYear(), date.getMonth(), 1).getTime();
    totals.set(month, (totals.get(month) ?? 0) + value);
  }
  return [...totals].sort(([a], [b]) => a - b).slice(-6).map(([month, total]) => ({
    m: new Date(month).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }),
    [metric]: total,
  }));
}
