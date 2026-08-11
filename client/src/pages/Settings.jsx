import { useState } from "react";
import { useAuth } from "../hooks/useAuth.js";
import { PERMISSIONS } from "../utils/permissions.js";
import { teamService } from "../services/teamService.js";
import { authService } from "../services/authService.js";
import { isStrongPassword } from "../utils/validators.js";

const TABS = [
  { id: "profile", label: "Profile" },
  { id: "security", label: "Security" },
  { id: "notifications", label: "Notifications" },
];

export default function Settings() {
  const { user, can, setUser } = useAuth();
  const [tab, setTab] = useState("profile");

  const tabs = can(PERMISSIONS.SETTINGS_MANAGE) ? [...TABS, { id: "admin", label: "Admin" }] : TABS;

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl font-semibold text-ink">Settings</h2>

      <div className="flex gap-1 border-b border-border">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
              tab === t.id ? "border-pink text-ink" : "border-transparent text-ink-faint hover:text-ink-soft"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="max-w-lg">
        {tab === "profile" && <ProfileTab user={user} setUser={setUser} />}
        {tab === "security" && <SecurityTab />}
        {tab === "notifications" && <NotificationsTab />}
        {tab === "admin" && <AdminTab />}
      </div>
    </div>
  );
}

function ProfileTab({ user, setUser }) {
  const [form, setForm] = useState({
    name: user.name || "",
    phone: user.phone || "",
    jobTitle: user.jobTitle || "",
    department: user.department || "",
  });
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage("");
    try {
      const updated = await teamService.updateMyProfile(form);
      setUser(updated);
      setMessage("Profile updated.");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card flex flex-col gap-4">
      {message && <p className="text-sm text-ink-soft">{message}</p>}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-ink-soft">Full name</label>
        <input className="input-field" value={form.name} onChange={handleChange("name")} />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-ink-soft">Email</label>
        <input className="input-field opacity-60" value={user.email} disabled />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-ink-soft">Phone</label>
        <input className="input-field" value={form.phone} onChange={handleChange("phone")} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-soft">Job title</label>
          <input className="input-field" value={form.jobTitle} onChange={handleChange("jobTitle")} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-soft">Department</label>
          <input className="input-field" value={form.department} onChange={handleChange("department")} />
        </div>
      </div>
      <button className="btn-primary w-fit" disabled={isSaving}>
        {isSaving ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}

function SecurityTab() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!isStrongPassword(form.newPassword)) {
      setError("New password must be at least 8 characters and include a letter and a number.");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError("New passwords don't match.");
      return;
    }

    setIsSaving(true);
    try {
      await authService.changePassword(form.currentPassword, form.newPassword);
      setMessage("Password changed successfully.");
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card flex flex-col gap-4">
      <h3 className="text-sm font-semibold text-ink">Change password</h3>
      {error && <p className="text-sm text-danger">{error}</p>}
      {message && <p className="text-sm text-success">{message}</p>}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-ink-soft">Current password</label>
        <input type="password" className="input-field" value={form.currentPassword} onChange={handleChange("currentPassword")} required />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-ink-soft">New password</label>
        <input type="password" className="input-field" value={form.newPassword} onChange={handleChange("newPassword")} required />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-ink-soft">Confirm new password</label>
        <input type="password" className="input-field" value={form.confirmPassword} onChange={handleChange("confirmPassword")} required />
      </div>
      <button className="btn-primary w-fit" disabled={isSaving}>
        {isSaving ? "Updating..." : "Update password"}
      </button>
    </form>
  );
}

function NotificationsTab() {
  const [prefs, setPrefs] = useState({ email: true, task: true, project: true, workspace: true });

  return (
    <div className="card flex flex-col gap-4">
      <p className="text-xs text-ink-faint">
        Preferences are stored locally in this MVP — wire this up to a user-preferences endpoint when you're ready to persist it server-side.
      </p>
      {Object.entries({
        email: "Email notifications",
        task: "Task notifications",
        project: "Project notifications",
        workspace: "Workspace announcements",
      }).map(([key, label]) => (
        <label key={key} className="flex items-center justify-between text-sm text-ink">
          {label}
          <input
            type="checkbox"
            checked={prefs[key]}
            onChange={(e) => setPrefs((p) => ({ ...p, [key]: e.target.checked }))}
            className="h-4 w-4 accent-pink"
          />
        </label>
      ))}
    </div>
  );
}

function AdminTab() {
  return (
    <div className="card flex flex-col gap-2">
      <h3 className="text-sm font-semibold text-ink">Workspace configuration</h3>
      <p className="text-sm text-ink-faint">
        Manage users and roles from the <span className="text-ink">Team</span> page. Company-wide configuration
        (allowed email domains, integrations, finance module) can be built out here in Phase 2.
      </p>
    </div>
  );
}
