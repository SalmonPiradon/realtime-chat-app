import { useState, type FormEvent } from "react";

interface MessageInputProps {
  roomName: string;
  disabled: boolean;
  onSend: (content: string) => Promise<void>;
}

export default function MessageInput({ roomName, disabled, onSend }: MessageInputProps) {
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || disabled || sending) return;

    setSending(true);
    try {
      await onSend(trimmed);
      setContent("");
    } catch {
      return;
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border-t border-border p-4">
      <div className="flex items-center gap-2 rounded-sm border border-border bg-bg px-3 py-2 focus-within:border-primary">
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          disabled={disabled}
          readOnly={sending}
          placeholder={`Message #${roomName}`}
          maxLength={2000}
          className="flex-1 bg-transparent text-body text-text outline-none placeholder:text-subtle"
        />
        <button
          type="submit"
          disabled={disabled || sending || !content.trim()}
          className="rounded-sm bg-primary px-4 py-1.5 text-label font-semibold text-white hover:opacity-90 disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </form>
  );
}