import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LoadingState } from '../components/ui/LoadingState';
import { ForgotPasswordPage } from '../features/auth/ForgotPasswordPage';
import { LoginPage } from '../features/auth/LoginPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { ResetPasswordPage } from '../features/auth/ResetPasswordPage';
import { ForbiddenPage } from '../features/public/ForbiddenPage';
import { HomePage } from '../features/public/HomePage';
import { NotFoundPage } from '../features/public/NotFoundPage';
import { AuthLayout } from '../layouts/AuthLayout';
import { PublicLayout } from '../layouts/PublicLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicOnlyRoute } from './PublicOnlyRoute';
import { RoleRoute } from './RoleRoute';

const AdminLayout = lazy(() =>
  import('../layouts/AdminLayout').then((m) => ({ default: m.AdminLayout })),
);
const EmployeeLayout = lazy(() =>
  import('../layouts/EmployeeLayout').then((m) => ({ default: m.EmployeeLayout })),
);
const ClientLayout = lazy(() =>
  import('../layouts/ClientLayout').then((m) => ({ default: m.ClientLayout })),
);

const AdminDashboardPage = lazy(() =>
  import('../features/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);
const EmployeeDashboardPage = lazy(() =>
  import('../features/employee/EmployeeDashboardPage').then((m) => ({
    default: m.EmployeeDashboardPage,
  })),
);
const ClientDashboardPage = lazy(() =>
  import('../features/client/ClientDashboardPage').then((m) => ({
    default: m.ClientDashboardPage,
  })),
);

const UsersPage = lazy(() =>
  import('../features/admin/UsersPage').then((m) => ({ default: m.UsersPage })),
);
const EmployeesPage = lazy(() =>
  import('../features/admin/EmployeesPage').then((m) => ({ default: m.EmployeesPage })),
);
const RolesPage = lazy(() =>
  import('../features/admin/RolesPage').then((m) => ({ default: m.RolesPage })),
);
const AuditLogsPage = lazy(() =>
  import('../features/admin/AuditLogsPage').then((m) => ({ default: m.AuditLogsPage })),
);
const SettingsPage = lazy(() =>
  import('../features/admin/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);
const CustomersManagementView = lazy(() =>
  import('../features/customers/CustomersManagementView').then((m) => ({
    default: m.CustomersManagementView,
  })),
);
const SalesManagementView = lazy(() =>
  import('../features/sales/SalesManagementView').then((m) => ({
    default: m.SalesManagementView,
  })),
);
const TasksManagementView = lazy(() =>
  import('../features/tasks/TasksManagementView').then((m) => ({
    default: m.TasksManagementView,
  })),
);
const ActivitiesView = lazy(() =>
  import('../features/activities/ActivitiesView').then((m) => ({ default: m.ActivitiesView })),
);
const ReportsOverviewPage = lazy(() =>
  import('../features/reports/ReportsOverviewPage').then((m) => ({
    default: m.ReportsOverviewPage,
  })),
);
const NotificationsPage = lazy(() =>
  import('../features/notifications/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  })),
);
const ClientProfilePage = lazy(() =>
  import('../features/client/ClientProfilePage').then((m) => ({ default: m.ClientProfilePage })),
);
const AccountSettingsPage = lazy(() =>
  import('../features/client/AccountSettingsPage').then((m) => ({
    default: m.AccountSettingsPage,
  })),
);

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a090d]">
      <LoadingState message="Cargando panel..." />
    </div>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Public site */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
          </Route>

          {/* Authentication pages */}
          <Route element={<PublicOnlyRoute />}>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
            </Route>
          </Route>

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="users" element={<UsersPage />} />
                <Route path="employees" element={<EmployeesPage />} />
                <Route path="customers" element={<CustomersManagementView mode="admin" />} />
                <Route path="roles" element={<RolesPage />} />
                <Route
                  path="sales"
                  element={
                    <SalesManagementView scopeLabel="Pipeline comercial global de toda la organización." />
                  }
                />
                <Route
                  path="tasks"
                  element={
                    <TasksManagementView scopeLabel="Supervisión global de tareas comerciales y operativas." />
                  }
                />
                <Route path="activities" element={<ActivitiesView mode="admin" />} />
                <Route path="reports" element={<ReportsOverviewPage />} />
                <Route path="audit" element={<AuditLogsPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
              </Route>
            </Route>

            <Route element={<RoleRoute allowedRoles={['EMPLOYEE', 'ADMIN']} />}>
              <Route path="/employee" element={<EmployeeLayout />}>
                <Route index element={<EmployeeDashboardPage />} />
                <Route path="customers" element={<CustomersManagementView mode="employee" />} />
                <Route
                  path="sales"
                  element={
                    <SalesManagementView scopeLabel="Oportunidades comerciales de tu cartera asignada." />
                  }
                />
                <Route
                  path="tasks"
                  element={
                    <TasksManagementView scopeLabel="Agenda operativa de tus tareas y clientes asignados." />
                  }
                />
                <Route path="activities" element={<ActivitiesView mode="employee" />} />
                <Route path="reports" element={<ReportsOverviewPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
              </Route>
            </Route>

            <Route element={<RoleRoute allowedRoles={['CLIENT']} />}>
              <Route path="/client" element={<ClientLayout />}>
                <Route index element={<ClientDashboardPage />} />
                <Route path="profile" element={<ClientProfilePage />} />
                <Route path="activities" element={<ActivitiesView mode="client" />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="settings" element={<AccountSettingsPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="/403" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
