import { Badge } from "../common/Badge.jsx";
import { STATUS_COLORS, PRIORITY_COLORS } from "../../utils/constants.js";
import { formatDate, isOverdue } from "../../utils/formatDate.js";

export function TaskListTable({ tasks, onTaskClick }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="min-w-full divide-y divide-border text-sm">
        <thead className="bg-surface">
          <tr>
            <Th>Task</Th>
            <Th>Project</Th>
            <Th>Assignee</Th>
            <Th>Priority</Th>
            <Th>Status</Th>
            <Th>Due</Th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border bg-surface/40">
          {tasks.map((task) => (
            <tr key={task._id} onClick={() => onTaskClick(task)} className="cursor-pointer hover:bg-surface-2">
              <Td className="font-medium text-ink">{task.title}</Td>
              <Td>{task.project?.name || "—"}</Td>
              <Td>{task.assignedTo?.name || "Unassigned"}</Td>
              <Td>
                <Badge className={PRIORITY_COLORS[task.priority]}>{task.priority}</Badge>
              </Td>
              <Td>
                <Badge className={STATUS_COLORS[task.status]}>{task.status}</Badge>
              </Td>
              <Td className={isOverdue(task.dueDate) ? "text-danger" : ""}>{formatDate(task.dueDate, "MMM d")}</Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Th({ children }) {
  return <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-ink-faint">{children}</th>;
}
function Td({ children, className = "" }) {
  return <td className={`px-4 py-3 text-ink-soft ${className}`}>{children}</td>;
}
