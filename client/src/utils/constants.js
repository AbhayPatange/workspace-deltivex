export const COMPANY = {
  name: "Deltivex Technologies",
  shortName: "Deltivex",
  domain: "deltivex.com",
};

export const ROLES = {
  FOUNDER: "founder",
  ADMIN: "admin",
  MANAGER: "manager",
  EMPLOYEE: "employee",
  INTERN: "intern",
};

export const ROLE_LABELS = {
  founder: "Founder",
  admin: "Admin",
  manager: "Manager",
  employee: "Employee",
  intern: "Intern",
};

export const PROJECT_STATUSES = ["Planning", "Active", "On Hold", "Completed", "Archived"];
export const PROJECT_PRIORITIES = ["Low", "Medium", "High", "Critical"];
export const TASK_STATUSES = ["Todo", "In Progress", "Review", "Completed"];
export const TASK_PRIORITIES = ["Low", "Medium", "High", "Critical"];

export const STATUS_COLORS = {
  Planning: "bg-ink-faint/20 text-ink-soft",
  Active: "bg-success/15 text-success",
  "On Hold": "bg-warning/15 text-warning",
  Completed: "bg-pink/15 text-pink-soft",
  Archived: "bg-ink-faint/20 text-ink-faint",
  Todo: "bg-ink-faint/20 text-ink-soft",
  "In Progress": "bg-warning/15 text-warning",
  Review: "bg-pink/15 text-pink-soft",
};

export const PRIORITY_COLORS = {
  Low: "bg-ink-faint/20 text-ink-soft",
  Medium: "bg-warning/15 text-warning",
  High: "bg-pink/15 text-pink-soft",
  Critical: "bg-danger/15 text-danger",
};
