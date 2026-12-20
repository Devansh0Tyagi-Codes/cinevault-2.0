import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Loader2, Shield } from 'lucide-react';
import { useAuthStore } from '@/stores/auth-store';

interface ProtectedRouteProps {
  children?: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const location = useLocation();
  const { user, isInitialized, isLoading } = useAuthStore();

  if (!isInitialized || isLoading) {
    return (
      <section
        className="py-16 px-4 bg-cv-canvas min-h-[60vh] flex items-center justify-center transition-colors duration-300"
        role="status"
        aria-live="polite"
      >
        <div className="bg-cv-card border border-cv-border rounded-2xl shadow-cv-card px-8 py-7 text-center text-cv-text max-w-sm w-full space-y-3">
          <div className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-cv-surface border border-cv-border-strong text-cv-cobalt">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
          <div className="space-y-1">
            <p className="font-sans text-base font-bold text-cv-text flex items-center justify-center space-x-1.5">
              <Shield className="h-4 w-4 text-cv-text-secondary" />
              <span>Verifying Session</span>
            </p>
            <p className="text-xs font-mono text-cv-text-muted">
              Checking authentication state...
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children ? <>{children}</> : <Outlet />;
}
