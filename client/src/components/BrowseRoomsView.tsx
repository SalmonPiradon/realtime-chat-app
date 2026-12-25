import { useState } from "react";
import type { Room } from "../types/room";
import RoomCard from "./RoomCard";

interface BrowseRoomsViewProps {
  rooms: Room[];
  joiningRoomId: number | null;
  onJoin: (roomId: number) => void;
  onOpenRoom: (roomId: number) => void;
  onOpenCreate: () => void;
}

type Filter = "all" | "joined" | "not-joined";

export default function BrowseRoomsView({
  rooms,
  joiningRoomId,
  onJoin,
  onOpenRoom,
  onOpenCreate,
}: BrowseRoomsViewProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const filteredRooms = rooms.filter((room) => {
    const matchesSearch = room.name.toLowerCase().includes(search.trim().toLowerCase());
    if (!matchesSearch) return false;
    if (filter === "joined") return room.isJoined;
    if (filter === "not-joined") return !room.isJoined;
    return true;
  });

  const joinedCount = rooms.filter((r) => r.isJoined).length;
  const notJoinedCount = rooms.length - joinedCount;

  return (
    <main className="flex-1 overflow-y-auto bg-bg p-8">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-h1 font-bold text-text">Browse rooms</h1>
            <p className="mt-1 text-body text-muted">
              Find rooms and join the conversation.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCreate}
            className="rounded-sm bg-primary px-4 py-2 text-label font-semibold text-white hover:opacity-90"
          >
            + New room
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search rooms by name..."
            className="w-full max-w-md rounded-sm border border-border bg-surface px-3.5 py-2 text-body text-text outline-none focus:border-primary"
          />

          <div className="flex items-center gap-2">
            {(
              [
                { key: "all", label: `All (${rooms.length})` },
                { key: "joined", label: `Joined (${joinedCount})` },
                { key: "not-joined", label: `Not joined (${notJoinedCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`rounded-full px-3.5 py-1.5 text-caption font-medium ${
                  filter === tab.key
                    ? "bg-text text-white"
                    : "border border-border bg-surface text-muted hover:bg-bg"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredRooms.length === 0 ? (
          <div className="mt-12 rounded-md border border-dashed border-border bg-surface p-10 text-center">
            <p className="text-title font-semibold text-text">No rooms found</p>
            <p className="mt-1 text-caption text-muted">
              Try a different search or create a new room.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                joining={joiningRoomId === room.id}
                onJoin={onJoin}
                onOpen={onOpenRoom}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}