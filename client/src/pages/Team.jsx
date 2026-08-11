import { useState } from "react";
import { Plus, Users } from "lucide-react";
import { useTeam } from "../hooks/useTeam.js";
import { useAuth } from "../hooks/useAuth.js";
import { teamService } from "../services/teamService.js";
import { PERMISSIONS } from "../utils/permissions.js";
import { TeamMemberRow } from "../components/team/TeamMemberRow.jsx";
import { InviteUserModal } from "../components/team/InviteUserModal.jsx";
import { EmptyState } from "../components/common/EmptyState.jsx";
import { ErrorState } from "../components/common/ErrorState.jsx";
import { LoadingState } from "../components/common/LoadingState.jsx";

export default function Team() {
  const { can } = useAuth();
  const { members, isLoading, error, refetch } = useTeam();
  const [showInvite, setShowInvite] = useState(false);

  const canManage = can(PERMISSIONS.TEAM_MANAGE);

  const handleCreate = async (payload) => {
    const result = await teamService.create(payload);
    refetch();
    return result;
  };

  const handleToggleActive = async (member) => {
    const label = member.isActive ? "deactivate" : "activate";
    if (!window.confirm(`Are you sure you want to ${label} ${member.name}?`)) return;
    await teamService.setActive(member._id, !member.isActive);
    refetch();
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-ink">Team</h2>
        {canManage && (
          <button className="btn-primary" onClick={() => setShowInvite(true)}>
            <Plus size={16} /> Add member
          </button>
        )}
      </div>

      {isLoading ? (
        <LoadingState label="Loading team..." />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : members.length === 0 ? (
        <EmptyState icon={Users} title="No team members yet" />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-surface">
              <tr>
                <Th>Member</Th>
                <Th>Role</Th>
                <Th>Department</Th>
                <Th>Status</Th>
                <Th>Last active</Th>
                <Th />
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-surface/40">
              {members.map((m) => (
                <TeamMemberRow key={m._id} member={m} canManage={canManage} onToggleActive={handleToggleActive} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showInvite && <InviteUserModal onClose={() => setShowInvite(false)} onSubmit={handleCreate} />}
    </div>
  );
}

function Th({ children }) {
  return <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-ink-faint">{children}</th>;
}
