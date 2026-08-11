import { useState } from "react";
import { Modal } from "../common/Modal.jsx";
import { ROLE_LABELS, ROLES } from "../../utils/constants.js";
import { useAuth } from "../../hooks/useAuth.js";

export function InviteUserModal({ onClose, onSubmit }) {
  const { user: currentUser } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: ROLES.EMPLOYEE,
    department: "",
    jobTitle: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [created, setCreated] = useState(null);

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const roleOptions = Object.values(ROLES).filter((r) => r !== ROLES.FOUNDER || currentUser.role === ROLES.FOUNDER);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      setError("Name and email are required.");
      return;
    }
    setIsSubmitting(true);
    setError("");
    try {
      const result = await onSubmit(form);
      setCreated(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (created) {
    return (
      <Modal title="Account created" onClose={onClose}>
        <div className="flex flex-col gap-3">
          <p className="text-sm text-ink">
            <span className="font-medium">{created.user.name}</span> ({created.user.email}) can now sign in.
          </p>
          <div className="rounded-md border border-border bg-surface-2 p-3">
            <p className="text-xs text-ink-faint">Temporary password (share this securely — shown only once):</p>
            <p className="mt-1 select-all font-mono text-sm text-pink-soft">{created.tempPassword}</p>
          </div>
          <p className="text-xs text-ink-faint">
            They should change this password after their first login (Settings → Security).
          </p>
          <button className="btn-primary mt-2" onClick={onClose}>
            Done
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title="Add team member" onClose={onClose} size="lg">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{error}</div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-soft">Full name</label>
            <input className="input-field" value={form.name} onChange={handleChange("name")} required />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-soft">Email</label>
            <input
              type="email"
              className="input-field"
              placeholder="name@deltivex.com"
              value={form.email}
              onChange={handleChange("email")}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-soft">Role</label>
            <select className="input-field" value={form.role} onChange={handleChange("role")}>
              {roleOptions.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-soft">Job title</label>
            <input className="input-field" value={form.jobTitle} onChange={handleChange("jobTitle")} />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-soft">Department</label>
          <input className="input-field" value={form.department} onChange={handleChange("department")} />
        </div>

        <div className="mt-2 flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? "Creating..." : "Create account"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
