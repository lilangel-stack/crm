import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AdminDashboardShellPage } from '../features/admin/AdminDashboardShellPage';
import { RolesPage } from '../features/admin/RolesPage';
import { ForgotPasswordPage } from '../features/auth/ForgotPasswordPage';
import { LoginPage } from '../features/auth/LoginPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { ResetPasswordPage } from '../features/auth/ResetPasswordPage';
import { ClientDashboardShellPage } from '../features/client/ClientDashboardShellPage';
import { EmployeeDashboardShellPage } from '../features/employee/EmployeeDashboardShellPage';
import { ForbiddenPage } from '../features/public/ForbiddenPage';
import { HomePage } from '../features/public/HomePage';
import { NotFoundPage } from '../features/public/NotFoundPage';
import { ModulePlaceholderPage } from '../features/shared/ModulePlaceholderPage';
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

        {/* Authentication pages (redirect to role dashboard if already authenticated) */}
        <Route element={<PublicOnlyRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>
        </Route>

        {/* Protected routes requiring valid session */}
        <Route element={<ProtectedRoute />}>
          {/* Admin Dashboard */}
          <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardShellPage />} />
              <Route path="roles" element={<RolesPage />} />
              <Route
                path="users"
                element={
                  <ModulePlaceholderPage
                    title="Gestión de Usuarios"
                    description="Alta, edición, estado y asignación de roles a usuarios."
                    phase="Fase 5"
                  />
                }
              />
              <Route
                path="employees"
                element={
                  <ModulePlaceholderPage
                    title="Gestión de Empleados"
                    description="Administración de perfiles comerciales, cargos y departamentos."
                    phase="Fase 5"
                  />
                }
              />
              <Route
                path="customers"
                element={
                  <ModulePlaceholderPage
                    title="Gestión de Clientes"
                    description="Cartera global de clientes y asignaciones a empleados."
                    phase="Fase 6"
                  />
                }
              />
              <Route
                path="sales"
                element={
                  <ModulePlaceholderPage
                    title="Gestión de Ventas"
                    description="Pipeline comercial y seguimiento global de oportunidades."
                    phase="Fase 7"
                  />
                }
              />
              <Route
                path="tasks"
                element={
                  <ModulePlaceholderPage
                    title="Tareas"
                    description="Supervisión y asignación de tareas operativas."
                    phase="Fase 7"
                  />
                }
              />
              <Route
                path="activities"
                element={
                  <ModulePlaceholderPage
                    title="Actividades"
                    description="Historial global de interacciones con clientes."
                    phase="Fase 7"
                  />
                }
              />
              <Route
                path="reports"
                element={
                  <ModulePlaceholderPage
                    title="Reportes y Estadísticas"
                    description="Indicadores de desempeño comercial y operativo."
                    phase="Fase 8"
                  />
                }
              />
              <Route
                path="audit"
                element={
                  <ModulePlaceholderPage
                    title="Auditoría del Sistema"
                    description="Bitácora inmutable de operaciones sensibles y seguridad."
                    phase="Fase 8"
                  />
                }
              />
              <Route
                path="settings"
                element={
                  <ModulePlaceholderPage
                    title="Configuración General"
                    description="Parámetros globales de la plataforma y reglas de registro."
                    phase="Fase 5"
                  />
                }
              />
            </Route>
          </Route>

          {/* Employee Dashboard */}
          <Route element={<RoleRoute allowedRoles={['EMPLOYEE', 'ADMIN']} />}>
            <Route path="/employee" element={<EmployeeLayout />}>
              <Route index element={<EmployeeDashboardShellPage />} />
              <Route
                path="customers"
                element={
                  <ModulePlaceholderPage
                    title="Clientes Asignados"
                    description="Cartera filtrada únicamente a los clientes bajo tu gestión."
                    phase="Fase 6"
                  />
                }
              />
              <Route
                path="sales"
                element={
                  <ModulePlaceholderPage
                    title="Oportunidades Comerciales"
                    description="Gestión de propuestas, etapas y cierres de venta."
                    phase="Fase 7"
                  />
                }
              />
              <Route
                path="tasks"
                element={
                  <ModulePlaceholderPage
                    title="Mis Tareas"
                    description="Agenda operativa, prioridades y vencimientos."
                    phase="Fase 7"
                  />
                }
              />
              <Route
                path="activities"
                element={
                  <ModulePlaceholderPage
                    title="Actividades Comerciales"
                    description="Registro de llamadas, correos, reuniones y seguimiento."
                    phase="Fase 7"
                  />
                }
              />
              <Route
                path="reports"
                element={
                  <ModulePlaceholderPage
                    title="Indicadores Comerciales"
                    description="Resumen de rendimiento de tu cartera asignada."
                    phase="Fase 8"
                  />
                }
              />
            </Route>
          </Route>

          {/* Client Portal */}
          <Route element={<RoleRoute allowedRoles={['CLIENT']} />}>
            <Route path="/client" element={<ClientLayout />}>
              <Route index element={<ClientDashboardShellPage />} />
              <Route
                path="profile"
                element={
                  <ModulePlaceholderPage
                    title="Mi Perfil"
                    description="Consulta y edición controlada de tu información personal."
                    phase="Fase 6"
                  />
                }
              />
              <Route
                path="activities"
                element={
                  <ModulePlaceholderPage
                    title="Historial de Actividades"
                    description="Interacciones visibles asociadas exclusivamente a tu cuenta."
                    phase="Fase 7"
                  />
                }
              />
              <Route
                path="notifications"
                element={
                  <ModulePlaceholderPage
                    title="Notificaciones"
                    description="Alertas y avisos recientes de tu cuenta."
                    phase="Fase 8"
                  />
                }
              />
              <Route
                path="settings"
                element={
                  <ModulePlaceholderPage
                    title="Configuración de Cuenta"
                    description="Seguridad de contraseña y preferencias personales."
                    phase="Fase 8"
                  />
                }
              />
            </Route>
          </Route>
        </Route>

        {/* Error routes */}
        <Route path="/403" element={<ForbiddenPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
