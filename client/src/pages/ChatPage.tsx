import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../contexts/authentication";
import type { Room, RoomMember } from "../types/room";
import Sidebar from "../components/Sidebar";
import BrowseRoomsView from "../components/BrowseRoomsView";
import CreateRoomModal from "../components/CreateRoomModal";
import ConfirmModal from "../components/ConfirmModal";
import RoomMembersPanel from "../components/RoomMembersPanel";

const API_BASE_URL = import.meta.env.VITE_API_URL;

export default function ChatPage() {
  const { state } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [activeView, setActiveView] = useState<"chat" | "browse">("browse");
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [joiningRoomId, setJoiningRoomId] = useState<number | null>(null); //ใช้ปิดปุ่ม Join หลังกด join ห้องแล้ว
  const [createOpen, setCreateOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"leave" | "delete" | null>(null);

  const joinedRooms = rooms.filter((r) => r.isJoined);
  const selectedRoom = joinedRooms.find((r) => r.id === selectedRoomId) ?? null;

  const fetchRooms = async () => {
    try {
      const res = await axios.get<Room[]>(`${API_BASE_URL}/api/rooms`);
      setRooms(res.data);
    } finally {
      setLoadingRooms(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  useEffect(() => {
    if (!selectedRoomId) {
      setMembers([]);
      return;
    }

    let cancelled = false; //กันการทำงานซ้ำของ useEffect ถ้าเปลี่ยนห้องไปมาเร็วๆ
    setLoadingMembers(true);
    axios
      .get<RoomMember[]>(`${API_BASE_URL}/api/rooms/${selectedRoomId}/members`)
      .then((res) => {
        if (!cancelled) setMembers(res.data);
      })
      .finally(() => {
        if (!cancelled) setLoadingMembers(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedRoomId]);

  const handleCreateRoom = async (name: string) => {
    const res = await axios.post<Room>(`${API_BASE_URL}/api/rooms`, { name });
    setRooms((prev) => [res.data, ...prev]);
    setSelectedRoomId(res.data.id);
    setActiveView("chat");
  };

  const handleJoinRoom = async (roomId: number) => {
    setJoiningRoomId(roomId);
    try {
      await axios.post(`${API_BASE_URL}/api/rooms/${roomId}/join`);
      setRooms((prev) =>
        prev.map((r) =>
          r.id === roomId ? { ...r, isJoined: true, memberCount: r.memberCount + 1 } : r,
        ),
      );
    } finally {
      setJoiningRoomId(null);
    }
  };

  const handleLeaveRoom = async () => {
    if (!selectedRoom) return;
    const leavingId = selectedRoom.id;
    await axios.delete(`${API_BASE_URL}/api/rooms/${leavingId}/leave`);
    setRooms((prev) =>
      prev.map((r) =>
        r.id === leavingId
          ? { ...r, isJoined: false, memberCount: Math.max(0, r.memberCount - 1) }
          : r,
      ),
    );
    setSelectedRoomId(null);
    setActiveView("browse");
  };

  const handleDeleteRoom = async () => {
    if (!selectedRoom) return;

    const deletingId = selectedRoom.id;
    await axios.delete(`${API_BASE_URL}/api/rooms/${deletingId}`);
    setRooms((prev) => prev.filter((r) => r.id !== deletingId));
    setSelectedRoomId(null);
    setActiveView("browse");
  };

  const handleOpenRoom = (roomId: number) => {
    setSelectedRoomId(roomId);
    setActiveView("chat");
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-bg">
      <Sidebar
        joinedRooms={joinedRooms}
        selectedRoomId={selectedRoomId}
        activeView={activeView}
        onSelectRoom={handleOpenRoom}
        onOpenBrowse={() => setActiveView("browse")}
        onOpenCreate={() => setCreateOpen(true)}
      />

      {loadingRooms ? (
        <main className="flex flex-1 items-center justify-center bg-surface">
          <p className="text-body text-muted">Loading rooms...</p>
        </main>
      ) : activeView === "browse" ? (
        <BrowseRoomsView
          rooms={rooms}
          joiningRoomId={joiningRoomId}
          onJoin={handleJoinRoom}
          onOpenRoom={handleOpenRoom}
          onOpenCreate={() => setCreateOpen(true)}
        />
      ) : !selectedRoom ? (
        <main className="flex flex-1 items-center justify-center bg-surface p-8">
          <div className="max-w-sm text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-h2 font-semibold text-primary">
              #
            </div>
            <h2 className="mt-4 text-h2 font-bold text-text">No rooms yet</h2>
            <p className="mt-2 text-body text-muted">
              Create a room for your team, or browse rooms to join a conversation that is already going.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="rounded-sm bg-primary px-4 py-2 text-label font-semibold text-white hover:opacity-90"
              >
                + Create room
              </button>
              <button
                type="button"
                onClick={() => setActiveView("browse")}
                className="rounded-sm border border-border bg-surface px-4 py-2 text-label font-medium text-text hover:bg-bg"
              >
                Browse rooms
              </button>
            </div>
          </div>
        </main>
      ) : (
        <>
          {/* หน้าห้องแชท */}
          <main className="flex flex-1 flex-col bg-surface">
            <header className="flex items-center justify-between border-b border-border px-6 py-4">
              <div className="flex items-center gap-2">
                <span className="text-h2 font-semibold text-primary">#</span>
                <h1 className="text-h2 font-bold text-text">{selectedRoom.name}</h1>
              </div>
              <div className="flex items-center gap-3">
                {selectedRoom.createdById === state.user?.id && (
                  <button
                    type="button"
                    onClick={() => setConfirmAction("delete")}
                    className="rounded-sm px-2 py-1 text-label font-medium text-danger hover:bg-danger-soft"
                  >
                    Delete room
                  </button>
                )}
                <span className="text-caption text-muted">
                  {selectedRoom.memberCount} {selectedRoom.memberCount === 1 ? "member" : "members"}
                </span>
              </div>
            </header>

            <div className="flex flex-1 items-center justify-center p-8">
              <div className="max-w-sm text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-h2 font-semibold text-primary">
                  #
                </div>
                <h2 className="mt-4 text-h2 font-bold text-text">No messages yet</h2>
                <p className="mt-2 text-body text-muted">
                  You are inside #{selectedRoom.name}. Real-time messaging will be connected in the next step.
                </p>
              </div>
            </div>

            <div className="border-t border-border p-4">
              <div className="flex items-center gap-2 rounded-sm border border-border bg-bg px-3.5 py-2.5">
                <input
                  type="text"
                  disabled
                  placeholder={`Message #${selectedRoom.name} (coming in feature/chat)`}
                  className="flex-1 bg-transparent text-body text-subtle outline-none"
                />
              </div>
            </div>
          </main>

          <RoomMembersPanel
            members={members}
            loading={loadingMembers}
            onLeaveRoom={() => setConfirmAction("leave")}
          />
        </>
      )}

      <CreateRoomModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleCreateRoom}
      />
      <ConfirmModal
        open={confirmAction !== null}
        title={confirmAction === "delete" ? "Delete this room?" : "Leave this room?"}
        message={
          confirmAction === "delete"
            ? `#${selectedRoom?.name} will be removed for everyone. This cannot be undone.`
            : `You will leave #${selectedRoom?.name}. You can join again from Browse rooms.`
        }
        confirmLabel={confirmAction === "delete" ? "Delete room" : "Leave room"}
        onClose={() => setConfirmAction(null)}
        onConfirm={confirmAction === "delete" ? handleDeleteRoom : handleLeaveRoom}
      />
    </div>
  );
}