import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  Building2,
  FileText,
  Bell,
  Activity,
  Wallet,
  Settings,
  X,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import { useWorkspaceContext } from "../../context/WorkspaceContext.jsx";
import { PERMISSIONS } from "../../utils/permissions.js";
import { COMPANY } from "../../utils/constants.js";

const NAV_SECTIONS = [
  {
    label: null,
    items: [{ to: "/workspace/dashboard", label: "Dashboard", icon: LayoutDashboard, permission: null }],
  },
  {
    label: "Workspace",
    items: [
      { to: "/workspace/projects", label: "Projects", icon: FolderKanban, permission: PERMISSIONS.PROJECTS_VIEW },
      { to: "/workspace/tasks", label: "Tasks", icon: CheckSquare, permission: PERMISSIONS.TASKS_VIEW },
      { to: "/workspace/team", label: "Team", icon: Users, permission: PERMISSIONS.TEAM_VIEW },
      { to: "/workspace/clients", label: "Clients", icon: Building2, permission: PERMISSIONS.CLIENTS_VIEW },
      { to: "/workspace/documents", label: "Documents", icon: FileText, permission: PERMISSIONS.DOCUMENTS_VIEW },
    ],
  },
  {
    label: "Communication",
    items: [
      { to: "/workspace/notifications", label: "Notifications", icon: Bell, permission: PERMISSIONS.NOTIFICATIONS_VIEW },
      { to: "/workspace/activity", label: "Activity", icon: Activity, permission: PERMISSIONS.ACTIVITY_VIEW },
    ],
  },
  {
    label: "Management",
    items: [{ to: "/workspace/finance", label: "Finance", icon: Wallet, permission: PERMISSIONS.FINANCE_VIEW }],
  },
  {
    label: null,
    items: [{ to: "/workspace/settings", label: "Settings", icon: Settings, permission: null }],
  },
];

export function Sidebar() {
  const { can, user } = useAuth();
  const { sidebarOpen, closeSidebar } = useWorkspaceContext();

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={closeSidebar} aria-hidden="true" />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 shrink-0 transform border-r border-border bg-bg-raised transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-pink-gradient text-sm font-bold text-white">
              D
            </div>
            <span className="text-sm font-semibold tracking-tight text-ink">{COMPANY.shortName}</span>
          </div>
          <button className="text-ink-soft hover:text-ink lg:hidden" onClick={closeSidebar} aria-label="Close sidebar">
            <X size={18} />
          </button>
        </div>

        <nav className="flex flex-col gap-5 overflow-y-auto px-3 py-5">
          {NAV_SECTIONS.map((section, i) => {
            const visibleItems = section.items.filter((item) => !item.permission || can(item.permission));
            if (!visibleItems.length) return null;

            return (
              <div key={i}>
                {section.label && (
                  <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
                    {section.label}
                  </p>
                )}
                <div className="flex flex-col gap-0.5">
                  {visibleItems.map(({ to, label, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      onClick={closeSidebar}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-pink/10 text-pink-soft"
                            : "text-ink-soft hover:bg-surface hover:text-ink"
                        }`
                      }
                    >
                      <Icon size={17} strokeWidth={2} />
                      {label}
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        {user && (
          <div className="absolute inset-x-0 bottom-0 border-t border-border p-3">
            <div className="flex items-center gap-2.5 rounded-md px-2 py-1.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-2 text-xs font-semibold text-ink">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{user.name}</p>
                <p className="truncate text-xs text-ink-faint capitalize">{user.role}</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
