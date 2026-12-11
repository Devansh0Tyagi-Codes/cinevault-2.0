import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldAlert, Clapperboard } from 'lucide-react';
import { getSupabaseConfigStatus } from '@/services/supabase/client';

interface AuthLayoutProps {
  kicker?: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export default function AuthLayout({
  kicker = 'CINEVAULT MEMBER ACCESS',
  title,
  subtitle,
  children,
  footer,
}: AuthLayoutProps) {
  const configStatus = getSupabaseConfigStatus();

  return (
    <section
      className="py-10 sm:py-16 px-4 sm:px-6 lg:px-8 bg-minimal-canvas"
      aria-labelledby="auth-page-title"
    >
      <div className="max-w-md mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center space-x-2 text-xs font-mono font-bold text-[#E1E9ED] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded px-1 py-0.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>BACK TO DISCOVERY</span>
          </Link>

          <div className="inline-flex items-center space-x-1.5 text-[11px] font-mono text-[#C4D2D9]">
            <Clapperboard className="h-3.5 w-3.5" />
            <span>CINEVAULT 2.0</span>
          </div>
        </div>

        <div className="bg-white border border-[#DEDFDC] rounded-2xl shadow-card p-6 sm:p-8 text-[#202020] space-y-6">
          <div className="space-y-2 border-b border-[#EBEBE8] pb-5">
            <span className="inline-block px-2 py-0.5 rounded bg-[#E1E9ED]/65 border border-[#C4D2D9] text-[10px] font-mono font-bold tracking-wider uppercase text-[#304957]">
              {kicker}
            </span>
            <h1
              id="auth-page-title"
              className="font-display text-2xl sm:text-3xl font-extrabold text-[#202020] tracking-tight"
            >
              {title}
            </h1>
            <p className="font-sans text-sm text-[#686868] leading-relaxed">{subtitle}</p>
          </div>

          {!configStatus.configured && configStatus.message && (
            <div
              role="status"
              className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start space-x-2.5 text-xs text-amber-950"
            >
              <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-display font-bold text-amber-950">
                  Supabase Development Configuration Needed
                </p>
                <p className="font-sans text-amber-900 leading-relaxed">
                  {configStatus.message}
                </p>
              </div>
            </div>
          )}

          {children}

          {footer && (
            <div className="pt-5 border-t border-[#EBEBE8] text-center text-xs font-sans text-[#686868]">
              {footer}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
