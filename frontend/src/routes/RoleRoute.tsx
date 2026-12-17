import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../app/providers/useAuth';

export interface RoleRouteProps {
  allowedRoles?: string[];
  requiredPermissions?: string[];
}

export function RoleRoute({ allowedRoles, requiredPermissions }: RoleRouteProps) {
  const { user, hasPermission } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const roleAllowed =
    !allowedRoles ||
    allowedRoles.length === 0 ||
    allowedRoles.some((role) => user.roles.includes(role));

  const permissionsAllowed =
    !requiredPermissions ||
    requiredPermissions.length === 0 ||
    requiredPermissions.every((permission) => hasPermission(permission));

  if (!roleAllowed || !permissionsAllowed) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
