import { CheckCheck } from "lucide-react";
import { formatRelative } from "../../utils/formatDate.js";

export function NotificationPanel({ notifications, onMarkRead, onMarkAllRead, onClose }) {
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="absolute right-0 z-50 mt-2 w-80 rounded-md border border-border bg-surface shadow-lg">
        <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
          <p className="text-sm font-semibold text-ink">Notifications</p>
          <button
            className="flex items-center gap-1 text-xs font-medium text-ink-soft hover:text-pink-soft"
            onClick={onMarkAllRead}
          >
            <CheckCheck size={13} /> Mark all read
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto">
          {notifications.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-ink-faint">You're all caught up.</p>
          ) : (
            notifications.map((n) => (
              <button
                key={n._id}
                onClick={() => onMarkRead(n._id)}
                className={`flex w-full flex-col gap-0.5 border-b border-border px-3 py-2.5 text-left last:border-0 hover:bg-surface-2 ${
                  n.isRead ? "" : "bg-pink/5"
                }`}
              >
                <p className="text-sm text-ink">{n.message}</p>
                <span className="text-xs text-ink-faint">{formatRelative(n.createdAt)}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </>
  );
}
