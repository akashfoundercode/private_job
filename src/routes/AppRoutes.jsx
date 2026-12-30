import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import LoginPage from '../pages/Auth/LoginPage';
import DashboardPage from '../pages/Dashboard/DashboardPage';
import UsersPage from '../pages/Users/UsersPage';
import CategoriesPage from '../pages/Categories/CategoriesPage';
import JobsPage from '../pages/Jobs/JobsPage';
import ApplicationsPage from '../pages/Applications/ApplicationsPage';
import PlansPage from '../pages/Plans/PlansPage';
import SubscriptionsPage from '../pages/Subscriptions/SubscriptionsPage';
import PaymentsPage from '../pages/Payments/PaymentsPage';
import InvitesPage from '../pages/Invites/InvitesPage';
import BannersPage from '../pages/Banners/BannersPage';
import NotificationsPage from '../pages/Notifications/NotificationsPage';
import CmsPage from '../pages/Cms/CmsPage';
import SettingsPage from '../pages/Settings/SettingsPage';
import { ROUTES } from '../constants/routes';
import useAuth from '../hooks/useAuth';

export default function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path={ROUTES.LOGIN}
        element={isAuthenticated ? <Navigate to={ROUTES.DASHBOARD} replace /> : <LoginPage />}
      />
      <Route element={isAuthenticated ? <DashboardLayout /> : <Navigate to={ROUTES.LOGIN} replace />}>
        <Route index element={<DashboardPage />} />
        <Route path={ROUTES.USERS.slice(1)} element={<UsersPage />} />
        <Route path={`${ROUTES.USERS.slice(1)}/:id`} element={<UsersPage />} />
        <Route path={ROUTES.CATEGORIES.slice(1)} element={<CategoriesPage />} />
        <Route path={ROUTES.JOBS.slice(1)} element={<JobsPage />} />
        <Route path={ROUTES.APPLICATIONS.slice(1)} element={<ApplicationsPage />} />
        <Route path={ROUTES.PLANS.slice(1)} element={<PlansPage />} />
        <Route path={ROUTES.SUBSCRIPTIONS.slice(1)} element={<SubscriptionsPage />} />
        <Route path={ROUTES.PAYMENTS.slice(1)} element={<PaymentsPage />} />
        <Route path={ROUTES.INVITES.slice(1)} element={<InvitesPage />} />
        <Route path={ROUTES.BANNERS.slice(1)} element={<BannersPage />} />
        <Route path={ROUTES.NOTIFICATIONS.slice(1)} element={<NotificationsPage />} />
        <Route path={ROUTES.CMS.slice(1)} element={<CmsPage />} />
        <Route path={ROUTES.SETTINGS.slice(1)} element={<SettingsPage />} />
        <Route
          path="*"
          element={
            <div className="card p-10 text-center">
              <p className="text-xl font-bold text-neutral-900">No Page Found</p>
            </div>
          }
        />
      </Route>
    </Routes>
  );
}
