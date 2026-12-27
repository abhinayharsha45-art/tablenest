import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import * as ui from '../lib/ui';

export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth();
  const location = useLocation();
  // Remember where the visitor was going, so login can send them back there
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (role && user.role !== role) return <div className={ui.emptyPage}><h2>This area is not for your account type</h2></div>;
  return children;
}
