import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Bell, LogOut, User as UserIcon, Settings as SettingsIcon } from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import { useWorkspaceContext } from "../../context/WorkspaceContext.jsx";
import { useNotifications } from "../../hooks/useNotifications.js";
import { NotificationPanel } from "../notifications/NotificationPanel.jsx";

export function Topbar({ title }) {
  const { user, logout } = useAuth();
  const { toggleSidebar } = useWorkspaceContext();
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-bg/95 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <button className="text-ink-soft hover:text-ink lg:hidden" onClick={toggleSidebar} aria-label="Open sidebar">
          <Menu size={20} />
        </button>
        <h1 className="text-base font-semibold text-ink">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative">
          <button
            className="relative rounded-md p-2 text-ink-soft hover:bg-surface hover:text-ink"
            onClick={() => setShowNotifications((s) => !s)}
            aria-label="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-pink px-1 text-[10px] font-semibold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
          {showNotifications && (
            <NotificationPanel
              notifications={notifications}
              onMarkRead={markRead}
              onMarkAllRead={markAllRead}
              onClose={() => setShowNotifications(false)}
            />
          )}
        </div>

        <div className="relative">
          <button
            className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-2 text-xs font-semibold text-ink hover:ring-1 hover:ring-border-strong"
            onClick={() => setShowUserMenu((s) => !s)}
            aria-label="User menu"
          >
            {user?.name?.charAt(0).toUpperCase()}
          </button>
          {showUserMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
              <div className="absolute right-0 z-50 mt-2 w-48 rounded-md border border-border bg-surface py-1 shadow-lg">
                <div className="border-b border-border px-3 py-2">
                  <p className="truncate text-sm font-medium text-ink">{user?.name}</p>
                  <p className="truncate text-xs text-ink-faint">{user?.email}</p>
                </div>
                <button
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-ink-soft hover:bg-surface-2 hover:text-ink"
                  onClick={() => {
                    setShowUserMenu(false);
                    navigate("/workspace/settings");
                  }}
                >
                  <UserIcon size={15} /> Profile
                </button>
                <button
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-ink-soft hover:bg-surface-2 hover:text-ink"
                  onClick={() => {
                    setShowUserMenu(false);
                    navigate("/workspace/settings");
                  }}
                >
                  <SettingsIcon size={15} /> Settings
                </button>
                <button
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-danger hover:bg-surface-2"
                  onClick={handleLogout}
                >
                  <LogOut size={15} /> Log out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
