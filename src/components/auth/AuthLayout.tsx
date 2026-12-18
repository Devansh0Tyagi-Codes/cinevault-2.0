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
      className="py-10 sm:py-16 px-4 sm:px-6 lg:px-8 bg-cv-canvas text-cv-text min-h-[calc(100vh-4rem)] transition-colors duration-300"
      aria-labelledby="auth-page-title"
    >
      <div className="max-w-md mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center space-x-2 text-xs font-mono font-bold text-cv-text-secondary hover:text-cv-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cv-accent rounded px-1 py-0.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>BACK TO DISCOVERY</span>
          </Link>

          <div className="inline-flex items-center space-x-1.5 text-[11px] font-mono text-cv-accent">
            <Clapperboard className="h-3.5 w-3.5" />
            <span>CINEVAULT 2.0</span>
          </div>
        </div>

        <div className="bg-cv-card border border-cv-border rounded-2xl shadow-cv-card p-6 sm:p-8 text-cv-text space-y-6">
          <div className="space-y-2 border-b border-cv-border pb-5">
            <span className="inline-block px-2 py-0.5 rounded bg-cv-accent/15 border border-cv-accent/35 text-[10px] font-mono font-bold tracking-wider uppercase text-cv-accent">
              {kicker}
            </span>
            <h1
              id="auth-page-title"
              className="font-editorial text-2xl sm:text-3xl font-medium text-cv-text tracking-tight"
            >
              {title}
            </h1>
            <p className="font-sans text-sm text-cv-text-secondary leading-relaxed">{subtitle}</p>
          </div>

          {!configStatus.configured && configStatus.message && (
            <div
              role="status"
              className="rounded-xl bg-cv-accent/12 border border-cv-accent/40 p-3.5 flex items-start space-x-2.5 text-xs text-cv-text"
            >
              <ShieldAlert className="h-4 w-4 text-cv-accent shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-sans font-bold text-cv-text">
                  Supabase Development Configuration Needed
                </p>
                <p className="font-sans text-cv-text-secondary leading-relaxed">
                  {configStatus.message}
                </p>
              </div>
            </div>
          )}

          {children}

          {footer && (
            <div className="pt-5 border-t border-cv-border text-center text-xs font-sans text-cv-text-secondary">
              {footer}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
