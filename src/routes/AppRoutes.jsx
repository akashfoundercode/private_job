import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import Loader from '../components/Loader';
import LoginPage from '../pages/Auth/LoginPage';
import { ROUTES } from '../constants/routes';
import useAuth from '../hooks/useAuth';

const DashboardPage = lazy(() => import('../pages/Dashboard/DashboardPage'));
const UsersPage = lazy(() => import('../pages/Users/UsersPage'));
const CategoriesPage = lazy(() => import('../pages/Categories/CategoriesPage'));
const JobsPage = lazy(() => import('../pages/Jobs/JobsPage'));
const ApplicationsPage = lazy(() => import('../pages/Applications/ApplicationsPage'));
const PlansPage = lazy(() => import('../pages/Plans/PlansPage'));
// const SubscriptionsPage = lazy(() => import('../pages/Subscriptions/SubscriptionsPage'));
// const PaymentsPage = lazy(() => import('../pages/Payments/PaymentsPage'));
// const InvitesPage = lazy(() => import('../pages/Invites/InvitesPage'));
// const BannersPage = lazy(() => import('../pages/Banners/BannersPage'));
// const NotificationsPage = lazy(() => import('../pages/Notifications/NotificationsPage'));
// const CmsPage = lazy(() => import('../pages/Cms/CmsPage'));
// const SettingsPage = lazy(() => import('../pages/Settings/SettingsPage'));

export default function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route
          path={ROUTES.LOGIN}
          element={isAuthenticated ? <Navigate to={ROUTES.DASHBOARD} replace /> : <LoginPage />}
        />
        <Route element={isAuthenticated ? <DashboardLayout /> : <Navigate to={ROUTES.LOGIN} replace />}>
          <Route index element={<DashboardPage />} />
          <Route path={ROUTES.USERS.slice(1)} element={<UsersPage />} />
          <Route path={ROUTES.CATEGORIES.slice(1)} element={<CategoriesPage />} />
          <Route path={ROUTES.JOBS.slice(1)} element={<JobsPage />} />
          <Route path={ROUTES.APPLICATIONS.slice(1)} element={<ApplicationsPage />} />
          <Route path={ROUTES.PLANS.slice(1)} element={<PlansPage />} />
          {/* <Route path={ROUTES.SUBSCRIPTIONS.slice(1)} element={<SubscriptionsPage />} /> */}
          {/* <Route path={ROUTES.PAYMENTS.slice(1)} element={<PaymentsPage />} /> */}
          {/* <Route path={ROUTES.INVITES.slice(1)} element={<InvitesPage />} /> */}
          {/* <Route path={ROUTES.BANNERS.slice(1)} element={<BannersPage />} /> */}
          {/* <Route path={ROUTES.NOTIFICATIONS.slice(1)} element={<NotificationsPage />} /> */}
          {/* <Route path={ROUTES.CMS.slice(1)} element={<CmsPage />} /> */}
          {/* <Route path={ROUTES.SETTINGS.slice(1)} element={<SettingsPage />} /> */}
          <Route
            path="*"
            element={
              <div className="card p-10 text-center">
                <p className="text-xl font-bold text-neutral-900">No Page Found</p>
                <p className="mt-1 text-sm text-muted">This page is currently disabled in routes.</p>
              </div>
            }
          />
        </Route>
      </Routes>
    </Suspense>
  );
}
