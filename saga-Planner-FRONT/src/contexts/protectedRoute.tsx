import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/authContext';

const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div>Carregando autenticação...</div>;
  }
  return isAuthenticated ? <Outlet /> : <Navigate to="/signIn" replace />;
};

export default ProtectedRoute;