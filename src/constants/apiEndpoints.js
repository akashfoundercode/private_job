export const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://privatejob.riderpe.com').replace(/\/+$/, '');

export const API_ENDPOINTS = {
  AUTH: {
    CHANGE_PASSWORD: '/api/users/change-password',
    LOGIN: '/api/admin/auth/login',
  },
  DASHBOARD: {
    GET: '/api/admin/dashboard',
  },
  USERS: {
    LIST: '/api/admin/users',
    DETAIL: (id) => `/api/admin/users/${id}`,
    TOGGLE_STATUS: (id) => `/api/admin/users/${id}/toggle-status`,
    CREATE: '/api/admin/users',
    DELETE: (id) => `/api/admin/users/${id}`,
  },
  CATEGORIES: {
    LIST: '/api/admin/job-categories',
    CREATE: '/api/admin/job-categories',
    UPDATE: (id) => `/api/admin/job-categories/${id}`,
    DELETE: (id) => `/api/admin/job-categories/${id}`,
  },
  SLIDERS: {
    LIST: '/api/admin/sliders',
    CREATE: '/api/admin/sliders',
    UPDATE: (id) => `/api/admin/sliders/${id}`,
    DELETE: (id) => `/api/admin/sliders/${id}`,
  },
  NOTIFICATIONS: {
    LIST: '/api/admin/notifications',
    SEND: '/api/admin/notifications',
    DELETE: (id) => `/api/admin/notifications/${id}`,
  },
  JOBS: {
    LIST: '/api/admin/jobs',
    DETAIL: (id) => `/api/admin/jobs/${id}`,
    CREATE: '/api/admin/jobs',
    UPDATE: (id) => `/api/admin/jobs/${id}`,
    DELETE: (id) => `/api/admin/jobs/${id}`,
  },
  PLANS: {
    LIST: '/api/admin/subscription-plans',
    CREATE: '/api/admin/subscription-plans',
    UPDATE: (id) => `/api/admin/subscription-plans/${id}`,
  },
  PAYMENTS: {
    LIST: '/api/admin/subscription-purchases',
    DETAIL: (id) => `/api/admin/subscription-purchases/${id}`,
    UPDATE: (id) => `/api/admin/subscription-purchases/${id}`,
  },
  APPLICATIONS: {
    LIST: '/api/admin/applications',
    DETAIL: (id) => `/api/admin/applications/${id}`,
    UPDATE_STATUS: (id) => `/api/admin/applications/${id}/status`,
  },
  POLICIES: {
    LIST: '/api/admin/policies',
    CREATE: '/api/admin/policies',
    UPDATE: (id) => `/api/admin/policies/${id}`,
  },
  PAYMENT_SETTINGS: '/api/admin/payment-settings',
  SUPPORT: {
    GET: '/api/admin/support',
    UPDATE: '/api/admin/support',
  },
  PEOPLE: {
    LIST: '/api/people',
  },
};
