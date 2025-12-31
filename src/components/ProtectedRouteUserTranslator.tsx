import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/Auth/useAuth';

type ProtectedRouteProps = {
  children: React.ReactNode;
  allowedRoles: string;
};

export default function ProtectedRouteUserTranslator({ children, allowedRoles }: ProtectedRouteProps) {
  const { token, role } = useAuth();

  const redirect = allowedRoles === 'admin' ? '/admin/login' : '/login';

  if (!token) {
    return <Navigate to={redirect} replace />;
  }

  if (role !== allowedRoles) {
    return <Navigate to="/unauthorized" replace />;
  }

  const payload = JSON.parse(atob(token.split('.')[1]));
  if (payload.exp * 1000 < Date.now()) {
    localStorage.removeItem('token');
    return <Navigate to={redirect} replace />;
  }

  return children;
}
