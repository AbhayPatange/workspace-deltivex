import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { formatDate, isOverdue, isDueToday } from "../../utils/formatDate.js";
import { STATUS_COLORS, PRIORITY_COLORS } from "../../utils/constants.js";
import { Badge } from "../common/Badge.jsx";
import { EmptyState } from "../common/EmptyState.jsx";
import { FolderKanban, CheckSquare } from "lucide-react";

export function SectionCard({ title, viewAllHref, children }) {
  return (
    <div className="card">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        {viewAllHref && (
          <Link to={viewAllHref} className="flex items-center gap-1 text-xs font-medium text-ink-soft hover:text-pink-soft">
            View all <ArrowUpRight size={13} />
          </Link>
        )}
      </div>
      {children}
    </div>
  );
}

export function ProjectRow({ project }) {
  return (
    <Link
      to={`/workspace/projects/${project._id}`}
      className="flex items-center justify-between rounded-md px-2 py-2.5 hover:bg-surface-2"
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-ink">{project.name}</p>
        <p className="truncate text-xs text-ink-faint">{project.owner?.name}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Badge className={STATUS_COLORS[project.status]}>{project.status}</Badge>
      </div>
    </Link>
  );
}

export function TaskRow({ task }) {
  const overdue = isOverdue(task.dueDate);
  const dueToday = isDueToday(task.dueDate);

  return (
    <Link to={`/workspace/tasks?task=${task._id}`} className="flex items-center justify-between rounded-md px-2 py-2.5 hover:bg-surface-2">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-ink">{task.title}</p>
        <p className="truncate text-xs text-ink-faint">{task.project?.name}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {task.dueDate && (
          <span className={`text-xs ${overdue ? "text-danger" : dueToday ? "text-warning" : "text-ink-faint"}`}>
            {formatDate(task.dueDate, "MMM d")}
          </span>
        )}
        <Badge className={PRIORITY_COLORS[task.priority]}>{task.priority}</Badge>
      </div>
    </Link>
  );
}

export function ActivityRow({ item }) {
  return (
    <div className="flex items-start gap-2.5 px-2 py-2.5">
      <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-[10px] font-semibold text-ink-soft">
        {item.user?.name?.charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0">
        <p className="text-sm text-ink">
          <span className="font-medium">{item.user?.name}</span>{" "}
          <span className="text-ink-soft">{humanizeAction(item.action)}</span>
        </p>
        <p className="text-xs text-ink-faint">{formatDate(item.createdAt, "MMM d, h:mm a")}</p>
      </div>
    </div>
  );
}

function humanizeAction(action) {
  const map = {
    "project.created": "created a project",
    "project.updated": "updated a project",
    "project.deleted": "deleted a project",
    "task.created": "created a task",
    "task.updated": "updated a task",
    "task.deleted": "deleted a task",
    "user.created": "added a team member",
    "user.deactivated": "deactivated a team member",
    "user.activated": "activated a team member",
    "auth.login": "logged in",
  };
  return map[action] || action;
}

export function EmptyProjects() {
  return <EmptyState icon={FolderKanban} title="No active projects" description="Create a project to get started." />;
}

export function EmptyTasks() {
  return <EmptyState icon={CheckSquare} title="Nothing pending" description="You're all caught up on tasks." />;
}
