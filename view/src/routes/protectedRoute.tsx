import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/auth/authContexts';

export function ProtectedRoute() {
  const { isAuthenticated } = useAuth();

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
