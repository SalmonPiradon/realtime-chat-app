import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
} from "@microsoft/signalr";
import { useAuth } from "../contexts/authentication";
import type { Room, RoomMember } from "../types/room";
import type { Message } from "../types/message";
import Sidebar from "../components/Sidebar";
import BrowseRoomsView from "../components/BrowseRoomsView";
import CreateRoomModal from "../components/CreateRoomModal";
import ConfirmModal from "../components/ConfirmModal";
import RoomMembersPanel from "../components/RoomMembersPanel";
import MessageList from "../components/MessageList";
import MessageInput from "../components/MessageInput";

const API_BASE_URL = import.meta.env.VITE_API_URL;

export default function ChatPage() {
  const { state } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [activeView, setActiveView] = useState<"chat" | "browse">("browse");
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [hubConnected, setHubConnected] = useState(false); // สถานะการเชื่อมต่อกับ SignalR ใช้เปิด-ปิดการส่งข้อความ
  const [joiningRoomId, setJoiningRoomId] = useState<number | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"leave" | "delete" | null>(null);

  const connectionRef = useRef<HubConnection | null>(null);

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
    let cancelled = false;

    const connection = new HubConnectionBuilder()
      .withUrl(`${API_BASE_URL}/hubs/chat`, {
        accessTokenFactory: () => localStorage.getItem("token") ?? "",
      })
      .withAutomaticReconnect()
      .build();

    connection.onreconnecting(() => {
      if (!cancelled) setHubConnected(false);
    });

    connection.onreconnected(() => {
      if (!cancelled) setHubConnected(true);
    });

    connection.onclose(() => {
      if (!cancelled) setHubConnected(false);
    });

    connectionRef.current = connection;

    // เริ่มการเชื่อมต่อกับ SignalR
    connection
      .start()
      .then(() => {
        if (!cancelled) setHubConnected(true);
      })
      .catch(() => {
        if (!cancelled) setHubConnected(false);
      });

    return () => {
      cancelled = true;
      setHubConnected(false);
      connection.stop();
      connectionRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!selectedRoomId) {
      setMembers([]);
      setMessages([]);
      return;
    }

    let cancelled = false; //กันการทำงานซ้ำของ useEffect ถ้าเปลี่ยนห้องไปมาเร็วๆ
    setLoadingMembers(true);
    setLoadingMessages(true);
    setMessages([]);

    axios
      .get<RoomMember[]>(`${API_BASE_URL}/api/rooms/${selectedRoomId}/members`)
      .then((res) => {
        if (!cancelled) setMembers(res.data);
      })
      .finally(() => {
        if (!cancelled) setLoadingMembers(false);
      });

    axios
      .get<Message[]>(`${API_BASE_URL}/api/rooms/${selectedRoomId}/messages`)
      .then((res) => {
        if (!cancelled) {
          setMessages((prev) => [
            ...res.data,
            ...prev.filter((m) => !res.data.some((old) => old.id === m.id)),
          ]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingMessages(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedRoomId]);

  useEffect(() => {
    const conn = connectionRef.current;
    if (!selectedRoomId || !hubConnected || !conn || conn.state !== HubConnectionState.Connected) {
      return;
    }

    const onMessage = (msg: Message) => {
      if (msg.roomId === selectedRoomId) {
        setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg])); //เอาข้อความใหม่ต่อท้ายข้อความเดิม
      }
    };

    conn.on("ReceiveMessage", onMessage); //เมื่อเซิร์ฟเวอร์ส่งอีเวนต์ ReceiveMessage ให้เรียก onMessage 
    conn.invoke("JoinRoom", selectedRoomId).catch(() => {});

    return () => {
      conn.off("ReceiveMessage", onMessage);
      if (conn.state === HubConnectionState.Connected) {
        conn.invoke("LeaveRoom", selectedRoomId).catch(() => {});
      }
    };
  }, [selectedRoomId, hubConnected]);

  const handleSendMessage = async (content: string) => {
    const conn = connectionRef.current;
    if (!selectedRoomId || !conn || conn.state !== HubConnectionState.Connected) {
      throw new Error("Chat is not connected.");
    }
    await conn.invoke("SendMessage", selectedRoomId, content);
  };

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
          <main className="flex min-h-0 min-w-0 flex-1 flex-col bg-surface">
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

            <MessageList
              roomName={selectedRoom.name}
              messages={messages}
              loading={loadingMessages}
              currentUserId={state.user?.id}
            />

            <MessageInput
              key={selectedRoom.id}
              roomName={selectedRoom.name}
              disabled={!hubConnected}
              onSend={handleSendMessage}
            />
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
