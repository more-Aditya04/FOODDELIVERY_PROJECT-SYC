import { Navigate } from 'react-router-dom';
import { useOwnerAuth } from '../context/OwnerAuthContext';

export default function OwnerProtectedRoute({ children }) {
  const { owner, loading } = useOwnerAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!owner) {
    return <Navigate to="/owner/login" replace />;
  }

  return children;
}
