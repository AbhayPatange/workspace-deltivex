export function LoadingState({ label = "Loading..." }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-16 text-sm text-ink-faint">
      <div className="h-4 w-4 animate-spin rounded-full border-2 border-border border-t-pink" />
      {label}
    </div>
  );
}

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-md bg-surface-2 ${className}`} />;
}
