import { useState } from "react";
import { Modal } from "../common/Modal.jsx";
import { PROJECT_STATUSES, PROJECT_PRIORITIES } from "../../utils/constants.js";

export function ProjectFormModal({ initial, onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: initial?.name || "",
    description: initial?.description || "",
    status: initial?.status || "Planning",
    priority: initial?.priority || "Medium",
    startDate: initial?.startDate ? initial.startDate.slice(0, 10) : "",
    deadline: initial?.deadline ? initial.deadline.slice(0, 10) : "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Project name is required.");
      return;
    }
    setIsSubmitting(true);
    setError("");
    try {
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal title={initial ? "Edit Project" : "New Project"} onClose={onClose} size="lg">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{error}</div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-soft">Project name</label>
          <input className="input-field" value={form.name} onChange={handleChange("name")} required />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-soft">Description</label>
          <textarea
            className="input-field min-h-20 resize-y"
            value={form.description}
            onChange={handleChange("description")}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-soft">Status</label>
            <select className="input-field" value={form.status} onChange={handleChange("status")}>
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-soft">Priority</label>
            <select className="input-field" value={form.priority} onChange={handleChange("priority")}>
              {PROJECT_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-soft">Start date</label>
            <input type="date" className="input-field" value={form.startDate} onChange={handleChange("startDate")} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-soft">Deadline</label>
            <input type="date" className="input-field" value={form.deadline} onChange={handleChange("deadline")} />
          </div>
        </div>

        <div className="mt-2 flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : initial ? "Save changes" : "Create project"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
