import { useState } from "react";
import { Modal } from "../common/Modal.jsx";
import { Badge } from "../common/Badge.jsx";
import { taskService } from "../../services/taskService.js";
import { useAuth } from "../../hooks/useAuth.js";
import { PERMISSIONS } from "../../utils/permissions.js";
import { TASK_STATUSES, PRIORITY_COLORS } from "../../utils/constants.js";
import { formatDate, formatRelative } from "../../utils/formatDate.js";

export function TaskDetailsModal({ task: initialTask, members, onClose, onUpdated }) {
  const { can, user } = useAuth();
  const [task, setTask] = useState(initialTask);
  const [comment, setComment] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const canEdit =
    can(PERMISSIONS.TASKS_EDIT) ||
    String(task.assignedTo?._id || task.assignedTo) === String(user._id) ||
    String(task.createdBy?._id || task.createdBy) === String(user._id);

  const handleStatusChange = async (status) => {
    setIsSaving(true);
    try {
      const updated = await taskService.update(task._id, { status });
      setTask(updated);
      onUpdated();
    } finally {
      setIsSaving(false);
    }
  };

  const handleAssigneeChange = async (assignedTo) => {
    setIsSaving(true);
    try {
      const updated = await taskService.update(task._id, { assignedTo: assignedTo || null });
      setTask(updated);
      onUpdated();
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setIsSubmittingComment(true);
    try {
      const updated = await taskService.addComment(task._id, comment.trim());
      setTask(updated);
      setComment("");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  return (
    <Modal title={task.title} onClose={onClose} size="lg">
      <div className="flex flex-col gap-4">
        {task.description && <p className="text-sm text-ink-soft">{task.description}</p>}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-faint">Status</label>
            <select
              className="input-field"
              value={task.status}
              disabled={!canEdit || isSaving}
              onChange={(e) => handleStatusChange(e.target.value)}
            >
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-faint">Assignee</label>
            <select
              className="input-field"
              value={task.assignedTo?._id || task.assignedTo || ""}
              disabled={!can(PERMISSIONS.TASKS_ASSIGN) || isSaving}
              onChange={(e) => handleAssigneeChange(e.target.value)}
            >
              <option value="">Unassigned</option>
              {(members || []).map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-ink-faint">
          <Badge className={PRIORITY_COLORS[task.priority]}>{task.priority}</Badge>
          {task.dueDate && <span>Due {formatDate(task.dueDate)}</span>}
          <span>Project: {task.project?.name}</span>
        </div>

        <div className="border-t border-border pt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-faint">
            Comments ({task.comments?.length || 0})
          </p>
          <div className="mb-3 flex max-h-48 flex-col gap-3 overflow-y-auto">
            {(task.comments || []).map((c, i) => (
              <div key={c._id || i} className="flex gap-2">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-[10px] font-semibold text-ink-soft">
                  {c.author?.name?.charAt(0).toUpperCase() || "?"}
                </div>
                <div>
                  <p className="text-sm text-ink">
                    <span className="font-medium">{c.author?.name}</span> {c.text}
                  </p>
                  <p className="text-xs text-ink-faint">{formatRelative(c.createdAt)}</p>
                </div>
              </div>
            ))}
            {(!task.comments || task.comments.length === 0) && (
              <p className="text-xs text-ink-faint">No comments yet.</p>
            )}
          </div>
          <form onSubmit={handleAddComment} className="flex gap-2">
            <input
              className="input-field"
              placeholder="Add a comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <button type="submit" className="btn-secondary" disabled={isSubmittingComment || !comment.trim()}>
              Post
            </button>
          </form>
        </div>
      </div>
    </Modal>
  );
}
