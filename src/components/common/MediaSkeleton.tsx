interface MediaSkeletonProps {
  aspectRatio?: '2.39/1' | '16/9' | '3/4' | '16/10' | '2/3';
  className?: string;
  surface?: 'dark' | 'light';
}

export default function MediaSkeleton({
  aspectRatio = '2/3',
  className = '',
}: MediaSkeletonProps) {
  const aspectClass =
    aspectRatio === '2.39/1'
      ? 'aspect-[2.39/1]'
      : aspectRatio === '16/9'
      ? 'aspect-[16/9]'
      : aspectRatio === '3/4'
      ? 'aspect-[3/4]'
      : aspectRatio === '2/3'
      ? 'aspect-[2/3]'
      : 'aspect-[16/10]';

  return (
    <div
      className={`animate-pulse rounded-lg border border-cv-border bg-cv-card text-cv-accent ${aspectClass} ${className} flex items-center justify-center overflow-hidden relative`}
      aria-label="Loading cinematic media..."
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-cv-surface/40 to-transparent"
      />
      <span className="relative z-10 text-[10px] font-sans font-medium tracking-[0.16em] uppercase opacity-75">
        Loading
      </span>
    </div>
  );
}
