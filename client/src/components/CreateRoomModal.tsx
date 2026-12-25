import { useState, type FormEvent } from "react";
import axios from "axios";

interface CreateRoomModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (name: string) => Promise<void>;
}

export default function CreateRoomModal({ open, onClose, onCreated }: CreateRoomModalProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Room name must be at least 2 characters.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await onCreated(trimmed);
      setName("");
      onClose();
    } catch (err) {
      if (axios.isAxiosError(err) && typeof err.response?.data === "string") {
        setError(err.response.data);
      } else {
        setError("Could not create room. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-text/40 p-4">
      <div className="w-full max-w-[440px] rounded-lg bg-surface p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-h2 font-bold text-text">Create a new room</h2>
            <p className="mt-1 text-caption text-muted">
              Give your room a short, memorable name.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm px-2 py-1 text-label text-muted hover:bg-bg"
          >
            x
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <div>
            <label htmlFor="room-name" className="mb-1.5 block text-label font-medium text-text">
              Room name
            </label>
            <input
              id="room-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. team-lunch"
              maxLength={50}
              className={`w-full rounded-sm border px-3 py-2 text-body text-text outline-none focus:border-primary ${
                error ? "border-error-border bg-danger-soft" : "border-border bg-surface"
              }`}
            />
            {error ? (
              <p className="mt-1.5 text-caption text-error-text">{error}</p>
            ) : (
              <p className="mt-1.5 text-caption text-subtle">2 to 50 characters.</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-sm border border-border bg-surface px-4 py-2 text-label font-medium text-text hover:bg-bg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-sm bg-primary px-4 py-2 text-label font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? "Creating..." : "Create room"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}