import {
  LayoutGrid, User, Layers, Briefcase, FileText, Tag,
  RefreshCw, Wallet, Users, Image, Bell, Settings,
} from 'lucide-react';

export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/',
  USERS: '/users',
  CATEGORIES: '/categories',
  JOBS: '/jobs',
  APPLICATIONS: '/applications',
  PLANS: '/plans',
  SUBSCRIPTIONS: '/subscriptions',
  PAYMENTS: '/payments',
  INVITES: '/invites',
  BANNERS: '/banners',
  NOTIFICATIONS: '/notifications',
  CMS: '/cms',
  SETTINGS: '/settings',
};

export const MENU_ITEMS = [
  { label: 'Dashboard', path: ROUTES.DASHBOARD, icon: LayoutGrid },
  { label: 'User Management', path: ROUTES.USERS, icon: User },
  { label: 'Job Categories', path: ROUTES.CATEGORIES, icon: Layers },
  { label: 'Job Management', path: ROUTES.JOBS, icon: Briefcase },
  { label: 'Job Applications', path: ROUTES.APPLICATIONS, icon: FileText },
  { label: 'Subscription Plans', path: ROUTES.PLANS, icon: Tag },
  { label: 'Subscriptions', path: ROUTES.SUBSCRIPTIONS, icon: RefreshCw },
  { label: 'Payment Verification', path: ROUTES.PAYMENTS, icon: Wallet },
  { label: 'Invited People', path: ROUTES.INVITES, icon: Users },
  { label: 'Banner Management', path: ROUTES.BANNERS, icon: Image },
  { label: 'Notifications', path: ROUTES.NOTIFICATIONS, icon: Bell },
  { label: 'CMS Management', path: ROUTES.CMS, icon: FileText },
  { label: 'Settings', path: ROUTES.SETTINGS, icon: Settings },
];
