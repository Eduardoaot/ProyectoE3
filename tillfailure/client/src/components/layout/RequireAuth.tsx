import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../store/auth';
import { PageLoader } from '../ui/Spinner';

/** Sends guests to /login and brings them back after they log in. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const user = useAuth((s) => s.user);
  const status = useAuth((s) => s.status);
  const location = useLocation();
  if (status !== 'ready') return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <>{children}</>;
}
