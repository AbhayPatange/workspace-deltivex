/**
 * Centralized RBAC permissions system.
 *
 * This is the ONLY place role -> permission mappings should be defined.
 * Never scatter `if (user.role === "founder")` checks around the codebase —
 * always go through can(user, permission) or the requirePermission middleware.
 *
 * Adding a new role or permission later only means editing this file.
 */

export const PERMISSIONS = Object.freeze({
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
  CLIENTS_CREATE: "clients.create",
  CLIENTS_EDIT: "clients.edit",
  CLIENTS_DELETE: "clients.delete",

  DOCUMENTS_VIEW: "documents.view",
  DOCUMENTS_UPLOAD: "documents.upload",
  DOCUMENTS_DELETE: "documents.delete",

  NOTIFICATIONS_VIEW: "notifications.view",
  NOTIFICATIONS_MANAGE: "notifications.manage",

  FINANCE_VIEW: "finance.view",
  FINANCE_MANAGE: "finance.manage",

  SETTINGS_VIEW: "settings.view",
  SETTINGS_MANAGE: "settings.manage",

  ACTIVITY_VIEW: "activity.view",
});

export const ROLES = Object.freeze({
  FOUNDER: "founder",
  ADMIN: "admin",
  MANAGER: "manager",
  EMPLOYEE: "employee",
  INTERN: "intern",
});

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

/**
 * Default permission set per role. A user's *effective* permissions are
 * this default set, further customized by any `permissions` overrides
 * stored directly on the user document (see User model).
 */
export const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.FOUNDER]: ALL_PERMISSIONS,

  [ROLES.ADMIN]: ALL_PERMISSIONS.filter((p) => p !== PERMISSIONS.FINANCE_MANAGE),

  [ROLES.MANAGER]: [
    PERMISSIONS.PROJECTS_VIEW,
    PERMISSIONS.PROJECTS_CREATE,
    PERMISSIONS.PROJECTS_EDIT,
    PERMISSIONS.TASKS_VIEW,
    PERMISSIONS.TASKS_CREATE,
    PERMISSIONS.TASKS_ASSIGN,
    PERMISSIONS.TASKS_EDIT,
    PERMISSIONS.TASKS_DELETE,
    PERMISSIONS.TEAM_VIEW,
    PERMISSIONS.CLIENTS_VIEW,
    PERMISSIONS.CLIENTS_CREATE,
    PERMISSIONS.CLIENTS_EDIT,
    PERMISSIONS.DOCUMENTS_VIEW,
    PERMISSIONS.DOCUMENTS_UPLOAD,
    PERMISSIONS.NOTIFICATIONS_VIEW,
    PERMISSIONS.ACTIVITY_VIEW,
    PERMISSIONS.SETTINGS_VIEW,
  ],

  [ROLES.EMPLOYEE]: [
    PERMISSIONS.PROJECTS_VIEW,
    PERMISSIONS.TASKS_VIEW,
    PERMISSIONS.TASKS_CREATE,
    PERMISSIONS.TASKS_EDIT,
    PERMISSIONS.TEAM_VIEW,
    PERMISSIONS.CLIENTS_VIEW,
    PERMISSIONS.DOCUMENTS_VIEW,
    PERMISSIONS.DOCUMENTS_UPLOAD,
    PERMISSIONS.NOTIFICATIONS_VIEW,
    PERMISSIONS.SETTINGS_VIEW,
  ],

  [ROLES.INTERN]: [
    PERMISSIONS.PROJECTS_VIEW,
    PERMISSIONS.TASKS_VIEW,
    PERMISSIONS.TASKS_EDIT,
    PERMISSIONS.TEAM_VIEW,
    PERMISSIONS.DOCUMENTS_VIEW,
    PERMISSIONS.NOTIFICATIONS_VIEW,
    PERMISSIONS.SETTINGS_VIEW,
  ],
});

/** Compute a user's effective permission set (role defaults + overrides). */
export function getEffectivePermissions(user) {
  const base = ROLE_PERMISSIONS[user.role] || [];
  const overrides = Array.isArray(user.permissions) ? user.permissions : [];
  return Array.from(new Set([...base, ...overrides]));
}

/** Check whether a user has a given permission. */
export function can(user, permission) {
  if (!user || !user.isActive) return false;
  return getEffectivePermissions(user).includes(permission);
}

/** Check whether a user has ALL of the given permissions. */
export function canAll(user, permissions = []) {
  return permissions.every((p) => can(user, p));
}

/** Check whether a user has ANY of the given permissions. */
export function canAny(user, permissions = []) {
  return permissions.some((p) => can(user, p));
}
