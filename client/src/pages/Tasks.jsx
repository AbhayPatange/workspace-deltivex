import { useEffect, useState } from "react";
import { Plus, LayoutGrid, List as ListIcon, CheckSquare } from "lucide-react";
import { useTasks } from "../hooks/useTasks.js";
import { useAuth } from "../hooks/useAuth.js";
import { taskService } from "../services/taskService.js";
import { projectService } from "../services/projectService.js";
import { teamService } from "../services/teamService.js";
import { PERMISSIONS } from "../utils/permissions.js";
import { KanbanBoard } from "../components/tasks/KanbanBoard.jsx";
import { TaskListTable } from "../components/tasks/TaskListTable.jsx";
import { TaskFormModal } from "../components/tasks/TaskFormModal.jsx";
import { TaskDetailsModal } from "../components/tasks/TaskDetailsModal.jsx";
import { EmptyState } from "../components/common/EmptyState.jsx";
import { ErrorState } from "../components/common/ErrorState.jsx";
import { Skeleton } from "../components/common/LoadingState.jsx";

export default function Tasks() {
  const { can } = useAuth();
  const { tasks, isLoading, error, refetch } = useTasks();
  const [view, setView] = useState("kanban");
  const [showForm, setShowForm] = useState(false);
  const [activeTask, setActiveTask] = useState(null);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);

  useEffect(() => {
    projectService.list().then(setProjects).catch(() => {});
    if (can(PERMISSIONS.TEAM_VIEW)) {
      teamService.list().then(setMembers).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (payload) => {
    await taskService.create(payload);
    refetch();
  };

  const handleStatusChange = async (taskId, status) => {
    await taskService.update(taskId, { status });
    refetch();
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-ink">Tasks</h2>
        <div className="flex items-center gap-2">
          <div className="flex rounded-md border border-border bg-surface p-0.5">
            <button
              className={`rounded px-2.5 py-1.5 ${view === "kanban" ? "bg-surface-2 text-ink" : "text-ink-faint"}`}
              onClick={() => setView("kanban")}
              aria-label="Kanban view"
            >
              <LayoutGrid size={15} />
            </button>
            <button
              className={`rounded px-2.5 py-1.5 ${view === "list" ? "bg-surface-2 text-ink" : "text-ink-faint"}`}
              onClick={() => setView("list")}
              aria-label="List view"
            >
              <ListIcon size={15} />
            </button>
          </div>
          {can(PERMISSIONS.TASKS_CREATE) && (
            <button className="btn-primary" onClick={() => setShowForm(true)}>
              <Plus size={16} /> New Task
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks yet"
          description="Create a task and assign it to a team member."
          action={
            can(PERMISSIONS.TASKS_CREATE) && (
              <button className="btn-primary" onClick={() => setShowForm(true)}>
                <Plus size={16} /> New Task
              </button>
            )
          }
        />
      ) : view === "kanban" ? (
        <KanbanBoard tasks={tasks} onStatusChange={handleStatusChange} onTaskClick={setActiveTask} />
      ) : (
        <TaskListTable tasks={tasks} onTaskClick={setActiveTask} />
      )}

      {showForm && (
        <TaskFormModal projects={projects} members={members} onClose={() => setShowForm(false)} onSubmit={handleCreate} />
      )}

      {activeTask && (
        <TaskDetailsModal
          task={activeTask}
          members={members}
          onClose={() => setActiveTask(null)}
          onUpdated={() => {
            refetch();
          }}
        />
      )}
    </div>
  );
}
