interface MediaSkeletonProps {
  aspectRatio?: '2.39/1' | '16/9' | '3/4' | '16/10' | '2/3';
  className?: string;
  surface?: 'dark' | 'light';
}

export default function MediaSkeleton({
  aspectRatio = '2/3',
  className = '',
  surface = 'dark',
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

  const isDark = surface === 'dark';

  return (
    <div
      className={`animate-pulse rounded-md border ${aspectClass} ${className} ${
        isDark
          ? 'bg-[#242C25] border-[#333B32] text-[#A5AE83]'
          : 'bg-[#E3E1D7]/60 border-[#E3E1D7] text-[#555F43]'
      } flex items-center justify-center overflow-hidden relative`}
      aria-label="Loading cinematic media..."
    >
      <span className="text-[10px] font-sans font-medium tracking-[0.16em] uppercase opacity-70">
        Loading
      </span>
    </div>
  );
}
