import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Trash2, Pencil } from "lucide-react";
import { projectService } from "../services/projectService.js";
import { useAuth } from "../hooks/useAuth.js";
import { PERMISSIONS } from "../utils/permissions.js";
import { STATUS_COLORS, PRIORITY_COLORS } from "../utils/constants.js";
import { formatDate } from "../utils/formatDate.js";
import { Badge } from "../components/common/Badge.jsx";
import { LoadingState } from "../components/common/LoadingState.jsx";
import { ErrorState } from "../components/common/ErrorState.jsx";
import { ProjectFormModal } from "../components/projects/ProjectFormModal.jsx";
import { TaskRow } from "../components/dashboard/DashboardSections.jsx";
import { EmptyTasks } from "../components/dashboard/DashboardSections.jsx";

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can } = useAuth();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showEdit, setShowEdit] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await projectService.get(id);
      setProject(data.project);
      setTasks(data.tasks);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleUpdate = async (payload) => {
    await projectService.update(id, payload);
    fetchData();
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this project? This also deletes its tasks. This cannot be undone.")) return;
    await projectService.remove(id);
    navigate("/workspace/projects");
  };

  if (isLoading) return <LoadingState label="Loading project..." />;
  if (error) return <ErrorState message={error} onRetry={fetchData} />;
  if (!project) return null;

  return (
    <div className="flex flex-col gap-6">
      <button
        className="flex w-fit items-center gap-1.5 text-sm text-ink-soft hover:text-ink"
        onClick={() => navigate("/workspace/projects")}
      >
        <ArrowLeft size={15} /> Back to projects
      </button>

      <div className="card flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-ink">{project.name}</h2>
            <p className="mt-1 text-sm text-ink-faint">{project.description || "No description provided."}</p>
          </div>
          <div className="flex gap-2">
            {can(PERMISSIONS.PROJECTS_EDIT) && (
              <button className="btn-secondary" onClick={() => setShowEdit(true)}>
                <Pencil size={14} /> Edit
              </button>
            )}
            {can(PERMISSIONS.PROJECTS_DELETE) && (
              <button className="btn-secondary text-danger" onClick={handleDelete}>
                <Trash2 size={14} /> Delete
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge className={STATUS_COLORS[project.status]}>{project.status}</Badge>
          <Badge className={PRIORITY_COLORS[project.priority]}>{project.priority}</Badge>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-border pt-4 sm:grid-cols-4">
          <Meta label="Owner" value={project.owner?.name} />
          <Meta label="Start date" value={formatDate(project.startDate)} />
          <Meta label="Deadline" value={formatDate(project.deadline)} />
          <Meta label="Progress" value={`${project.progress || 0}%`} />
        </div>

        {project.members?.length > 0 && (
          <div className="border-t border-border pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-faint">Team</p>
            <div className="flex flex-wrap gap-2">
              {project.members.map((m) => (
                <div key={m._id} className="flex items-center gap-1.5 rounded-full bg-surface-2 py-1 pl-1 pr-3">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-pink/20 text-[10px] font-semibold text-pink-soft">
                    {m.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs text-ink">{m.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="mb-3 text-sm font-semibold text-ink">Tasks ({tasks.length})</h3>
        {tasks.length === 0 ? (
          <EmptyTasks />
        ) : (
          <div className="flex flex-col divide-y divide-border/60">
            {tasks.map((t) => (
              <TaskRow key={t._id} task={{ ...t, project }} />
            ))}
          </div>
        )}
      </div>

      {showEdit && <ProjectFormModal initial={project} onClose={() => setShowEdit(false)} onSubmit={handleUpdate} />}
    </div>
  );
}

function Meta({ label, value }) {
  return (
    <div>
      <p className="text-xs text-ink-faint">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-ink">{value || "—"}</p>
    </div>
  );
}
