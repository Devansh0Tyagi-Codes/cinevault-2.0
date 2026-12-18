import { AlertCircle, RotateCcw } from 'lucide-react';

interface ErrorCardProps {
  message?: string;
  onRetry?: () => void;
  title?: string;
  surface?: 'light' | 'dark';
}

export default function ErrorCard({
  title = 'Service Interrupted',
  message = 'Failed to retrieve records from TMDB services.',
  onRetry,
}: ErrorCardProps) {
  return (
    <div className="p-6 rounded-xl border border-cv-border bg-cv-card text-cv-text-secondary space-y-3 transition-colors">
      <div className="flex items-center space-x-2.5">
        <AlertCircle className="h-5 w-5 shrink-0 text-cv-danger" />
        <h4 className="font-editorial text-lg font-medium text-cv-text">
          {title}
        </h4>
      </div>
      <p className="font-sans text-sm leading-relaxed text-cv-text-secondary">
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-lg border border-cv-border-strong bg-cv-surface hover:bg-cv-surface-hover hover:border-cv-accent text-cv-text text-xs font-sans font-medium tracking-wide transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5 text-cv-accent" />
          <span>RETRY REQUEST</span>
        </button>
      )}
    </div>
  );
}
