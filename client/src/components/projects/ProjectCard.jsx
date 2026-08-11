import { Link } from "react-router-dom";
import { Badge } from "../common/Badge.jsx";
import { STATUS_COLORS, PRIORITY_COLORS } from "../../utils/constants.js";
import { formatDate } from "../../utils/formatDate.js";

export function ProjectCard({ project }) {
  return (
    <Link to={`/workspace/projects/${project._id}`} className="card flex flex-col gap-3 transition-colors hover:border-border-strong">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold text-ink">{project.name}</h3>
        <Badge className={PRIORITY_COLORS[project.priority]}>{project.priority}</Badge>
      </div>

      {project.description && (
        <p className="line-clamp-2 text-xs text-ink-faint">{project.description}</p>
      )}

      <div className="mt-1">
        <div className="mb-1 flex items-center justify-between text-xs text-ink-faint">
          <span>Progress</span>
          <span>{project.progress || 0}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full bg-pink-gradient" style={{ width: `${project.progress || 0}%` }} />
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <Badge className={STATUS_COLORS[project.status]}>{project.status}</Badge>
        {project.deadline && <span className="text-xs text-ink-faint">Due {formatDate(project.deadline, "MMM d")}</span>}
      </div>

      <div className="flex items-center justify-between border-t border-border pt-3">
        <span className="text-xs text-ink-faint">{project.owner?.name}</span>
        <div className="flex -space-x-2">
          {(project.members || []).slice(0, 3).map((m) => (
            <div
              key={m._id}
              title={m.name}
              className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-surface bg-surface-2 text-[10px] font-semibold text-ink-soft"
            >
              {m.name?.charAt(0).toUpperCase()}
            </div>
          ))}
        </div>
      </div>
    </Link>
  );
}
