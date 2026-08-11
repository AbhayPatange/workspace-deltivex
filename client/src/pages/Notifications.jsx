import { Bell, CheckCheck } from "lucide-react";
import { useNotifications } from "../hooks/useNotifications.js";
import { EmptyState } from "../components/common/EmptyState.jsx";
import { LoadingState } from "../components/common/LoadingState.jsx";
import { formatRelative } from "../utils/formatDate.js";

export default function Notifications() {
  const { notifications, unreadCount, isLoading, markRead, markAllRead } = useNotifications();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-ink">Notifications</h2>
        {unreadCount > 0 && (
          <button className="btn-secondary" onClick={markAllRead}>
            <CheckCheck size={15} /> Mark all read
          </button>
        )}
      </div>

      {isLoading ? (
        <LoadingState label="Loading notifications..." />
      ) : notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" description="You'll see updates about your work here." />
      ) : (
        <div className="flex flex-col divide-y divide-border rounded-lg border border-border bg-surface">
          {notifications.map((n) => (
            <button
              key={n._id}
              onClick={() => markRead(n._id)}
              className={`flex items-start justify-between gap-3 px-4 py-3.5 text-left hover:bg-surface-2 ${
                n.isRead ? "" : "bg-pink/5"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${n.isRead ? "bg-transparent" : "bg-pink"}`} />
                <p className="text-sm text-ink">{n.message}</p>
              </div>
              <span className="shrink-0 text-xs text-ink-faint">{formatRelative(n.createdAt)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
