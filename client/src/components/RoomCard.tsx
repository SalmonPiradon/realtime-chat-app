import type { Room } from "../types/room";

interface RoomCardProps {
  room: Room;
  joining: boolean;
  onJoin: (roomId: number) => void;
  onOpen: (roomId: number) => void;
}

export default function RoomCard({ room, joining, onJoin, onOpen }: RoomCardProps) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-md border border-border bg-surface p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-primary-soft text-title font-semibold text-primary">
          #
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-title font-semibold text-text">{room.name}</h3>
          <p className="text-caption text-muted">
            {room.memberCount} {room.memberCount === 1 ? "member" : "members"}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        {room.isJoined ? (
          <>
            <button
              type="button"
              onClick={() => onOpen(room.id)}
              className="rounded-sm border border-border bg-surface px-3 py-1.5 text-label font-medium text-text hover:bg-bg"
            >
              Open
            </button>
            <button
              type="button"
              disabled
              className="rounded-sm bg-primary-soft px-3 py-1.5 text-label font-medium text-primary opacity-80"
            >
              Joined
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={joining}
            onClick={() => onJoin(room.id)}
            className="rounded-sm bg-primary px-4 py-1.5 text-label font-medium text-white hover:opacity-90 disabled:opacity-50"
          >
            {joining ? "Joining..." : "Join"}
          </button>
        )}
      </div>
    </div>
  );
}