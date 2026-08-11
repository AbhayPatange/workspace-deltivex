/**
 * Frontend mirror of the backend's role -> permission mapping.
 *
 * IMPORTANT: this is used ONLY to decide what to render (hide a nav item,
 * disable a button). The backend independently re-checks every request —
 * see server/src/middleware/role.middleware.js. Never treat a frontend
 * permission check as a security boundary.
 */

export const PERMISSIONS = {
  PROJECTS_VIEW: "projects.view",
  PROJECTS_CREATE: "projects.create",
  PROJECTS_EDIT: "projects.edit",
  PROJECTS_DELETE: "projects.delete",

  TASKS_VIEW: "tasks.view",
  TASKS_CREATE: "tasks.create",
  TASKS_ASSIGN: "tasks.assign",
  TASKS_EDIT: "tasks.edit",
  TASKS_DELETE: "tasks.delete",

  TEAM_VIEW: "team.view",
  TEAM_MANAGE: "team.manage",

  CLIENTS_VIEW: "clients.view",
  DOCUMENTS_VIEW: "documents.view",

  NOTIFICATIONS_VIEW: "notifications.view",

  FINANCE_VIEW: "finance.view",
  FINANCE_MANAGE: "finance.manage",

  SETTINGS_VIEW: "settings.view",
  SETTINGS_MANAGE: "settings.manage",

  ACTIVITY_VIEW: "activity.view",
};

/**
 * The server sends the user's effective permission list on login/me
 * (see AuthContext). This helper just checks membership in that list —
 * it does not recompute role -> permission mapping on the client.
 */
export function can(user, permission) {
  if (!user || !user.isActive) return false;
  return Array.isArray(user.permissions) && user.permissions.includes(permission);
}

export function canAny(user, permissions = []) {
  return permissions.some((p) => can(user, p));
}
