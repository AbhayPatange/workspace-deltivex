import { useEffect, useState } from "react";
import { dashboardService } from "../services/dashboardService.js";
import { useAuth } from "../hooks/useAuth.js";
import { LoadingState, Skeleton } from "../components/common/LoadingState.jsx";
import { ErrorState } from "../components/common/ErrorState.jsx";
import {
  SectionCard,
  ProjectRow,
  TaskRow,
  ActivityRow,
  EmptyProjects,
  EmptyTasks,
} from "../components/dashboard/DashboardSections.jsx";
import { can } from "../utils/permissions.js";
import { PERMISSIONS } from "../utils/permissions.js";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboard = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await dashboardService.get();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-7 w-64" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (error) return <ErrorState message={error} onRetry={fetchDashboard} />;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold text-ink">
          {greeting}, {user?.name?.split(" ")[0]}
        </h2>
        <p className="mt-1 text-sm text-ink-faint capitalize">{user?.role} · {user?.department || "Deltivex Technologies"}</p>
      </div>

      {data?.companyOverview && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label="Active team" value={data.companyOverview.totalUsers} />
          {data.companyOverview.projectsByStatus?.map((s) => (
            <StatCard key={s._id} label={s._id} value={s.count} />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SectionCard title="Active Projects" viewAllHref="/workspace/projects">
          {data.activeProjects?.length ? (
            <div className="flex flex-col divide-y divide-border/60">
              {data.activeProjects.map((p) => (
                <ProjectRow key={p._id} project={p} />
              ))}
            </div>
          ) : (
            <EmptyProjects />
          )}
        </SectionCard>

        <SectionCard title="My Pending Tasks" viewAllHref="/workspace/tasks">
          {data.myPendingTasks?.length ? (
            <div className="flex flex-col divide-y divide-border/60">
              {data.myPendingTasks.map((t) => (
                <TaskRow key={t._id} task={t} />
              ))}
            </div>
          ) : (
            <EmptyTasks />
          )}
        </SectionCard>

        <SectionCard title="Due Soon">
          {data.tasksDueSoon?.length ? (
            <div className="flex flex-col divide-y divide-border/60">
              {data.tasksDueSoon.map((t) => (
                <TaskRow key={t._id} task={t} />
              ))}
            </div>
          ) : (
            <EmptyTasks />
          )}
        </SectionCard>

        {can(user, PERMISSIONS.ACTIVITY_VIEW) && data.recentActivity?.length > 0 && (
          <SectionCard title="Recent Activity" viewAllHref="/workspace/activity">
            <div className="flex flex-col divide-y divide-border/60">
              {data.recentActivity.map((item) => (
                <ActivityRow key={item._id} item={item} />
              ))}
            </div>
          </SectionCard>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="card">
      <p className="text-2xl font-semibold text-ink">{value ?? "—"}</p>
      <p className="mt-1 text-xs capitalize text-ink-faint">{label}</p>
    </div>
  );
}
