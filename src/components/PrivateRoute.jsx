import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// Helper function to get dashboard path based on role
const getDashboardPath = (role) => {
  switch (role) {
    case 'Admin':
      return '/admin-dashboard';
    case 'Doctor':
      return '/doctor-dashboard';
    case 'Pharmacist':
      return '/pharmacist-dashboard';
    case 'Patient':
    default:
      return '/';
  }
};

function PrivateRoute({ children, requiredRole }) {
  const { currentUser, role } = useAuth();

  if (!currentUser) {
    return <Navigate to="/auth" />;
  }

  if (requiredRole && role && role !== requiredRole) {
    // Redirect user to their appropriate dashboard based on role
    const redirectPath = getDashboardPath(role);
    return <Navigate to={redirectPath} />;
  }

  return children;
}

export default PrivateRoute; 