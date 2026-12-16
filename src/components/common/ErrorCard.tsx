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
  surface = 'light',
}: ErrorCardProps) {
  const isDark = surface === 'dark';

  return (
    <div
      className={`p-6 rounded-md border space-y-3 ${
        isDark
          ? 'bg-[#242C25] border-[#333B32] text-[#E3E1D7]'
          : 'bg-[#FAF9F5] border-[#E3E1D7] text-[#333B32]'
      }`}
    >
      <div className="flex items-center space-x-2.5">
        <AlertCircle
          className={`h-5 w-5 shrink-0 ${isDark ? 'text-[#A5AE83]' : 'text-[#555F43]'}`}
        />
        <h4
          className={`font-editorial text-lg font-medium ${
            isDark ? 'text-[#FAF9F5]' : 'text-[#171B18]'
          }`}
        >
          {title}
        </h4>
      </div>
      <p
        className={`font-sans text-sm leading-relaxed ${
          isDark ? 'text-[#E3E1D7]' : 'text-[#333B32]'
        }`}
      >
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className={`inline-flex items-center space-x-2 px-3.5 py-2 rounded border text-xs font-sans font-medium tracking-wide transition-colors cursor-pointer ${
            isDark
              ? 'bg-[#171B18] hover:bg-[#333B32] border-[#333B32] hover:border-[#78835C] text-[#FAF9F5]'
              : 'bg-[#F3F1E9] hover:bg-[#E3E1D7] border-[#E3E1D7] hover:border-[#78835C] text-[#171B18]'
          }`}
        >
          <RotateCcw className={`h-3.5 w-3.5 ${isDark ? 'text-[#A5AE83]' : 'text-[#555F43]'}`} />
          <span>RETRY REQUEST</span>
        </button>
      )}
    </div>
  );
}
