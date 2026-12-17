import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../app/providers/useAuth';
import { LoadingState } from '../components/ui/LoadingState';

export function ProtectedRoute() {
  const { isAuthenticated, isBootstrapping } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08080a]">
        <LoadingState message="Verificando sesión segura..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
