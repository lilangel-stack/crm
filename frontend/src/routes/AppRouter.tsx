import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ActivitiesView } from '../features/activities/ActivitiesView';
import { AdminDashboardPage } from '../features/admin/AdminDashboardPage';
import { AuditLogsPage } from '../features/admin/AuditLogsPage';
import { EmployeesPage } from '../features/admin/EmployeesPage';
import { RolesPage } from '../features/admin/RolesPage';
import { SettingsPage } from '../features/admin/SettingsPage';
import { UsersPage } from '../features/admin/UsersPage';
import { ForgotPasswordPage } from '../features/auth/ForgotPasswordPage';
import { LoginPage } from '../features/auth/LoginPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { ResetPasswordPage } from '../features/auth/ResetPasswordPage';
import { AccountSettingsPage } from '../features/client/AccountSettingsPage';
import { ClientDashboardPage } from '../features/client/ClientDashboardPage';
import { ClientProfilePage } from '../features/client/ClientProfilePage';
import { CustomersManagementView } from '../features/customers/CustomersManagementView';
import { EmployeeDashboardPage } from '../features/employee/EmployeeDashboardPage';
import { NotificationsPage } from '../features/notifications/NotificationsPage';
import { ForbiddenPage } from '../features/public/ForbiddenPage';
import { HomePage } from '../features/public/HomePage';
import { NotFoundPage } from '../features/public/NotFoundPage';
import { ReportsOverviewPage } from '../features/reports/ReportsOverviewPage';
import { SalesManagementView } from '../features/sales/SalesManagementView';
import { TasksManagementView } from '../features/tasks/TasksManagementView';
import { AdminLayout } from '../layouts/AdminLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { ClientLayout } from '../layouts/ClientLayout';
import { EmployeeLayout } from '../layouts/EmployeeLayout';
import { PublicLayout } from '../layouts/PublicLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicOnlyRoute } from './PublicOnlyRoute';
import { RoleRoute } from './RoleRoute';

export function AppRouter() {
  return (
    <BrowserRouter>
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
    </BrowserRouter>
  );
}
