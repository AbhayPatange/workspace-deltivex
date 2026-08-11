import { useState } from "react";
import { MoreVertical, Power, PowerOff } from "lucide-react";
import { ROLE_LABELS } from "../../utils/constants.js";
import { formatRelative } from "../../utils/formatDate.js";

export function TeamMemberRow({ member, canManage, onToggleActive, onRoleChange }) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <tr className="hover:bg-surface-2">
      <td className="px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-2 text-xs font-semibold text-ink">
            {member.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-medium text-ink">{member.name}</p>
            <p className="text-xs text-ink-faint">{member.email}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-sm text-ink-soft capitalize">{ROLE_LABELS[member.role] || member.role}</td>
      <td className="px-4 py-3 text-sm text-ink-soft">{member.department || "—"}</td>
      <td className="px-4 py-3">
        <span
          className={`badge ${member.isActive ? "bg-success/15 text-success" : "bg-ink-faint/20 text-ink-faint"}`}
        >
          {member.isActive ? "Active" : "Deactivated"}
        </span>
      </td>
      <td className="px-4 py-3 text-sm text-ink-faint">{member.lastLoginAt ? formatRelative(member.lastLoginAt) : "Never"}</td>
      <td className="px-4 py-3 text-right">
        {canManage && (
          <div className="relative inline-block">
            <button className="rounded-md p-1.5 text-ink-faint hover:bg-surface hover:text-ink" onClick={() => setShowMenu((s) => !s)}>
              <MoreVertical size={15} />
            </button>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 z-50 mt-1 w-44 rounded-md border border-border bg-surface py-1 shadow-lg">
                  <button
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-ink-soft hover:bg-surface-2 hover:text-ink"
                    onClick={() => {
                      setShowMenu(false);
                      onToggleActive(member);
                    }}
                  >
                    {member.isActive ? <PowerOff size={14} /> : <Power size={14} />}
                    {member.isActive ? "Deactivate" : "Activate"}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </td>
    </tr>
  );
}
