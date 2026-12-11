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
        className="py-16 px-4 bg-minimal-canvas flex items-center justify-center"
        role="status"
        aria-live="polite"
      >
        <div className="bg-white border border-[#DEDFDC] rounded-2xl shadow-card px-8 py-7 text-center text-[#202020] max-w-sm w-full space-y-3">
          <div className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-[#E1E9ED] text-[#304957]">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
          <div className="space-y-1">
            <p className="font-display text-base font-bold text-[#202020] flex items-center justify-center space-x-1.5">
              <Shield className="h-4 w-4 text-[#304957]" />
              <span>Verifying Session</span>
            </p>
            <p className="text-xs font-mono text-[#686868]">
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
