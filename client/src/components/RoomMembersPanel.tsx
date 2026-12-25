import type { RoomMember } from "../types/room";

interface RoomMembersPanelProps {
  members: RoomMember[];
  loading: boolean;
  onLeaveRoom: () => void;
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function RoomMembersPanel({
  members,
  loading,
  onLeaveRoom,
}: RoomMembersPanelProps) {
  return (
    <aside className="flex h-screen w-[240px] shrink-0 flex-col border-l border-border bg-surface p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-overline font-semibold tracking-wider text-subtle uppercase">
          Members ({members.length})
        </span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <p className="text-caption text-subtle">Loading members...</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {members.map((member) => (
              <li key={member.id} className="flex items-center gap-2.5 rounded-sm px-2 py-1.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-caption font-semibold text-primary">
                  {getInitials(member.displayName)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-label font-medium text-text">
                    {member.displayName}
                  </p>
                  <p className="truncate text-caption text-subtle">@{member.username}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        type="button"
        onClick={onLeaveRoom}
        className="mt-4 w-full rounded-sm border border-error-border bg-danger-soft px-3 py-2 text-label font-medium text-error-text hover:opacity-90"
      >
        Leave room
      </button>
    </aside>
  );
}