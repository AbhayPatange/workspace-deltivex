import { useState } from "react";
import { Plus, FolderKanban, Search } from "lucide-react";
import { useProjects } from "../hooks/useProjects.js";
import { useAuth } from "../hooks/useAuth.js";
import { projectService } from "../services/projectService.js";
import { PERMISSIONS } from "../utils/permissions.js";
import { PROJECT_STATUSES } from "../utils/constants.js";
import { ProjectCard } from "../components/projects/ProjectCard.jsx";
import { ProjectFormModal } from "../components/projects/ProjectFormModal.jsx";
import { EmptyState } from "../components/common/EmptyState.jsx";
import { ErrorState } from "../components/common/ErrorState.jsx";
import { Skeleton } from "../components/common/LoadingState.jsx";

export default function Projects() {
  const { can } = useAuth();
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const { projects, isLoading, error, refetch } = useProjects({
    ...(statusFilter && { status: statusFilter }),
    ...(search && { search }),
  });

  const handleCreate = async (payload) => {
    await projectService.create(payload);
    refetch();
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-ink">Projects</h2>
        {can(PERMISSIONS.PROJECTS_CREATE) && (
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={16} /> New Project
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            className="input-field w-56 pl-8"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input-field w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {PROJECT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create your first project to start assigning work."
          action={
            can(PERMISSIONS.PROJECTS_CREATE) && (
              <button className="btn-primary" onClick={() => setShowForm(true)}>
                <Plus size={16} /> New Project
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p._id} project={p} />
          ))}
        </div>
      )}

      {showForm && <ProjectFormModal onClose={() => setShowForm(false)} onSubmit={handleCreate} />}
    </div>
  );
}
