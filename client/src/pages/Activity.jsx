import { useEffect, useState } from "react";
import { Activity as ActivityIcon } from "lucide-react";
import { activityService } from "../services/dashboardService.js";
import { EmptyState } from "../components/common/EmptyState.jsx";
import { LoadingState } from "../components/common/LoadingState.jsx";
import { ErrorState } from "../components/common/ErrorState.jsx";
import { formatDate } from "../utils/formatDate.js";

export default function Activity() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchActivity = async (p = 1) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await activityService.list({ page: p });
      setItems(data.items);
      setPages(data.pages);
      setPage(data.page);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchActivity();
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-xl font-semibold text-ink">Activity Log</h2>

      {isLoading ? (
        <LoadingState label="Loading activity..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchActivity(page)} />
      ) : items.length === 0 ? (
        <EmptyState icon={ActivityIcon} title="No activity yet" />
      ) : (
        <>
          <div className="flex flex-col divide-y divide-border rounded-lg border border-border bg-surface">
            {items.map((item) => (
              <div key={item._id} className="flex items-start gap-3 px-4 py-3.5">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-[11px] font-semibold text-ink-soft">
                  {item.user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-ink">
                    <span className="font-medium">{item.user?.name}</span>{" "}
                    <span className="text-ink-soft">
                      {item.action.replace(/[._]/g, " ")} · {item.resource}
                    </span>
                  </p>
                  <p className="text-xs text-ink-faint">{formatDate(item.createdAt, "MMM d, yyyy · h:mm a")}</p>
                </div>
              </div>
            ))}
          </div>

          {pages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button className="btn-secondary" disabled={page <= 1} onClick={() => fetchActivity(page - 1)}>
                Previous
              </button>
              <span className="text-sm text-ink-faint">
                Page {page} of {pages}
              </span>
              <button className="btn-secondary" disabled={page >= pages} onClick={() => fetchActivity(page + 1)}>
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
