type SkeletonProps = {
  className?: string | undefined;
};

export function Skeleton({ className }: SkeletonProps): React.ReactElement {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-surface-2 ${className ?? ''}`}
    />
  );
}
