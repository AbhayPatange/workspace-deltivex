import { AlertTriangle } from "lucide-react";

export function ErrorState({ message = "Something went wrong.", onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-danger/20 bg-danger/5 py-12 text-center">
      <AlertTriangle size={20} className="text-danger" />
      <p className="text-sm text-ink">{message}</p>
      {onRetry && (
        <button className="btn-secondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
