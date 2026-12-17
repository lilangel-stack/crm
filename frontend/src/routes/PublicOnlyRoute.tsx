import { Navigate, Outlet } from 'react-router-dom';
import { getDefaultRouteForRoles } from '../app/providers/auth.context';
import { useAuth } from '../app/providers/useAuth';
import { LoadingState } from '../components/ui/LoadingState';

export function PublicOnlyRoute() {
  const { user, isAuthenticated, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08080a]">
        <LoadingState message="Comprobando sesión..." />
      </div>
    );
  }

  if (isAuthenticated && user) {
    return <Navigate to={getDefaultRouteForRoles(user.roles)} replace />;
  }

  return <Outlet />;
}
