import { useState } from "react";
import { Modal } from "../common/Modal.jsx";
import { TASK_STATUSES, TASK_PRIORITIES } from "../../utils/constants.js";

export function TaskFormModal({ initial, projects, members, onClose, onSubmit }) {
  const [form, setForm] = useState({
    title: initial?.title || "",
    description: initial?.description || "",
    project: initial?.project?._id || initial?.project || projects?.[0]?._id || "",
    assignedTo: initial?.assignedTo?._id || "",
    status: initial?.status || "Todo",
    priority: initial?.priority || "Medium",
    dueDate: initial?.dueDate ? initial.dueDate.slice(0, 10) : "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Task title is required.");
    if (!form.project) return setError("Select a project.");
    setIsSubmitting(true);
    setError("");
    try {
      await onSubmit({ ...form, assignedTo: form.assignedTo || undefined });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal title={initial ? "Edit Task" : "New Task"} onClose={onClose} size="lg">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{error}</div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-soft">Title</label>
          <input className="input-field" value={form.title} onChange={handleChange("title")} required />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-soft">Description</label>
          <textarea className="input-field min-h-16 resize-y" value={form.description} onChange={handleChange("description")} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-soft">Project</label>
            <select className="input-field" value={form.project} onChange={handleChange("project")} disabled={!!initial}>
              {(projects || []).map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-soft">Assignee</label>
            <select className="input-field" value={form.assignedTo} onChange={handleChange("assignedTo")}>
              <option value="">Unassigned</option>
              {(members || []).map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-soft">Status</label>
            <select className="input-field" value={form.status} onChange={handleChange("status")}>
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-soft">Priority</label>
            <select className="input-field" value={form.priority} onChange={handleChange("priority")}>
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-soft">Due date</label>
            <input type="date" className="input-field" value={form.dueDate} onChange={handleChange("dueDate")} />
          </div>
        </div>

        <div className="mt-2 flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : initial ? "Save changes" : "Create task"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
