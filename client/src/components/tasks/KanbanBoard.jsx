import { TASK_STATUSES } from "../../utils/constants.js";
import { PRIORITY_COLORS } from "../../utils/constants.js";
import { Badge } from "../common/Badge.jsx";
import { formatDate, isOverdue } from "../../utils/formatDate.js";

export function KanbanBoard({ tasks, onStatusChange, onTaskClick }) {
  const columns = TASK_STATUSES.map((status) => ({
    status,
    items: tasks.filter((t) => t.status === status),
  }));

  const handleDrop = (e, status) => {
    const taskId = e.dataTransfer.getData("taskId");
    if (taskId) onStatusChange(taskId, status);
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {columns.map(({ status, items }) => (
        <div
          key={status}
          className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleDrop(e, status)}
        >
          <div className="flex items-center justify-between px-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-faint">{status}</p>
            <span className="text-xs text-ink-faint">{items.length}</span>
          </div>

          <div className="flex flex-col gap-2">
            {items.map((task) => (
              <div
                key={task._id}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("taskId", task._id)}
                onClick={() => onTaskClick(task)}
                className="cursor-pointer rounded-md border border-border bg-surface-2 p-3 transition-colors hover:border-border-strong"
              >
                <p className="text-sm font-medium text-ink">{task.title}</p>
                <p className="mt-0.5 truncate text-xs text-ink-faint">{task.project?.name}</p>
                <div className="mt-2 flex items-center justify-between">
                  <Badge className={PRIORITY_COLORS[task.priority]}>{task.priority}</Badge>
                  {task.dueDate && (
                    <span className={`text-xs ${isOverdue(task.dueDate) ? "text-danger" : "text-ink-faint"}`}>
                      {formatDate(task.dueDate, "MMM d")}
                    </span>
                  )}
                </div>
                {task.assignedTo && (
                  <div className="mt-2 flex items-center gap-1.5">
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-pink/20 text-[9px] font-semibold text-pink-soft">
                      {task.assignedTo.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-xs text-ink-soft">{task.assignedTo.name}</span>
                  </div>
                )}
              </div>
            ))}
            {items.length === 0 && <p className="px-1 py-4 text-center text-xs text-ink-faint">Empty</p>}
          </div>
        </div>
      ))}
    </div>
  );
}
