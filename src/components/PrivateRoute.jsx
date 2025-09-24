import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function PrivateRoute({ children, requiredRole }) {
  const { currentUser, role } = useAuth();

  if (!currentUser) {
    return <Navigate to="/auth" />;
  }

  if (requiredRole && role && role !== requiredRole) {
    // Redirect user to admin dashboard if admin; otherwise to home
    const redirectPath = role === 'Admin' ? '/admin-dashboard' : '/';
    return <Navigate to={redirectPath} />;
  }

  return children;
}

export default PrivateRoute; 