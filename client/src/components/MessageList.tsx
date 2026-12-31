import { useEffect, useRef } from "react";
import type { Message } from "../types/message";

interface MessageListProps {
  roomName: string;
  messages: Message[];
  loading: boolean;
  currentUserId: number | undefined;
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function formatTime(iso: string) {
  const hasZone = /(Z|[+-]\d{2}:\d{2})$/.test(iso);
  const date = new Date(hasZone ? iso : `${iso}Z`);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function MessageList({
  roomName,
  messages,
  loading,
  currentUserId,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <p className="text-body text-muted">Loading messages...</p>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="max-w-sm text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-h2 font-semibold text-primary">
            #
          </div>
          <h2 className="mt-4 text-h2 font-bold text-text">No messages yet</h2>
          <p className="mt-2 text-body text-muted">
            Say hello to start the conversation in #{roomName}.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
      <div className="flex flex-col gap-4">
        {messages.map((msg) => {
          const isMe = msg.userId === currentUserId;
          return (
            <div
              key={msg.id}
              className={`flex items-end gap-2.5 ${isMe ? "justify-end" : "justify-start"}`}
            >
              {!isMe && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-caption font-semibold text-primary">
                  {getInitials(msg.displayName)}
                </div>
              )}

              <div className={`flex max-w-[70%] min-w-0 flex-col ${isMe ? "items-end" : "items-start"}`}>
                <div className="mb-1 flex items-center gap-2 px-1">
                  {!isMe && (
                    <span className="text-caption font-semibold text-text">
                      {msg.displayName}
                    </span>
                  )}
                  <span className="text-micro text-subtle">{formatTime(msg.sentAt)}</span>
                </div>

                <div
                  className={`max-w-full rounded-md px-4 py-2.5 text-body break-words whitespace-pre-wrap ${
                    isMe
                      ? "rounded-br-sm bg-primary text-white"
                      : "rounded-bl-sm bg-bubble-other text-text"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}