import { useState } from "react";
import { useAuth } from "../contexts/authentication";
import type { Room } from "../types/room";

interface SidebarProps {
  joinedRooms: Room[];
  selectedRoomId: number | null;
  activeView: "chat" | "browse";
  onSelectRoom: (roomId: number) => void;
  onOpenBrowse: () => void;
  onOpenCreate: () => void;
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function Sidebar({
  joinedRooms,
  selectedRoomId,
  activeView,
  onSelectRoom,
  onOpenBrowse,
  onOpenCreate,
}: SidebarProps) {
  const { state, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const displayName = state.user?.displayName ?? "User";

  return (
    <aside className="flex h-screen w-[260px] shrink-0 flex-col border-r border-border bg-surface p-4">
      <div className="mb-4 flex items-center gap-2.5 px-1">
        <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary text-title font-bold text-white">
          H
        </div>
        <span className="text-h2 font-bold text-text">Huddle</span>
      </div>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={onOpenCreate}
          className="w-full rounded-sm bg-primary px-4 py-2 text-label font-semibold text-white hover:opacity-90"
        >
          + New room
        </button>
        <button
          type="button"
          onClick={onOpenBrowse}
          className={`w-full rounded-sm border px-4 py-2 text-label font-medium ${
            activeView === "browse"
              ? "border-primary bg-primary-soft text-primary"
              : "border-border bg-surface text-text hover:bg-bg"
          }`}
        >
          Browse rooms
        </button>
      </div>

      <div className="mt-6 flex items-center justify-between px-1">
        <span className="text-overline font-semibold tracking-wider text-subtle uppercase">
          Your rooms
        </span>
        <span className="text-caption text-subtle">{joinedRooms.length}</span>
      </div>

      <div className="mt-2 flex-1 overflow-y-auto">
        {joinedRooms.length === 0 ? (
          <div className="rounded-sm border border-dashed border-border p-3 text-center text-caption text-subtle">
            You haven&apos;t joined any rooms yet.
          </div>
        ) : (
          <ul className="flex flex-col gap-1">
            {joinedRooms.map((room) => {
              const active = activeView === "chat" && selectedRoomId === room.id;
              return (
                <li key={room.id}>
                  <button
                    type="button"
                    onClick={() => onSelectRoom(room.id)}
                    className={`flex w-full items-center gap-2.5 rounded-sm px-3 py-2 text-left transition ${
                      active
                        ? "bg-primary text-white"
                        : "text-text hover:bg-bg"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-sm text-label font-semibold ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-primary-soft text-primary"
                      }`}
                    >
                      #
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-label font-medium">{room.name}</p>
                      <p
                        className={`text-caption ${
                          active ? "text-white/80" : "text-muted"
                        }`}
                      >
                        {room.memberCount} {room.memberCount === 1 ? "member" : "members"}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="relative mt-4 pt-3">
        {menuOpen && (
          <div className="absolute right-0 bottom-16 left-0 rounded-md border border-border bg-surface p-1.5 shadow-md">
            <button
              type="button"
              disabled
              className="flex w-full items-center justify-between rounded-sm px-3 py-2 text-left text-label text-subtle"
            >
              <span>Profile &amp; settings</span>
              <span className="text-micro">Soon</span>
            </button>
            <div className="my-1 border-t border-border" />
            <button
              type="button"
              onClick={logout}
              className="w-full rounded-sm px-3 py-2 text-left text-label font-medium text-danger hover:bg-danger-soft"
            >
              Log out
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex w-full items-center justify-between rounded-sm bg-bg px-3 py-2.5 text-left hover:bg-border/40"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-caption font-semibold text-primary">
              {getInitials(displayName)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-label font-semibold text-text">{displayName}</p>
              <p className="flex items-center gap-1.5 text-caption text-muted">
                <span className="h-2 w-2 rounded-full bg-success" />
                Online
              </p>
            </div>
          </div>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={`shrink-0 text-muted transition-transform ${menuOpen ? "rotate-180" : ""}`}
          >
            <path d="m6 15 6-6 6 6" />
          </svg>
        </button>
      </div>
    </aside>
  );
}