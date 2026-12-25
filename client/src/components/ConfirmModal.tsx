import { useEffect, useState } from "react";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel,
  onClose,
  onConfirm,
}: ConfirmModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setSubmitting(false);
  }, [open]);

  if (!open) return null;

  const handleConfirm = async () => {
    setError("");
    setSubmitting(true);
    try {
      await onConfirm();
      onClose();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-text/40 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full max-w-[440px] rounded-lg bg-surface p-6 shadow-lg"
      >
        <h2 id="confirm-title" className="text-h2 font-bold text-text">
          {title}
        </h2>
        <p className="mt-1 text-body text-muted">{message}</p>
        {error && <p className="mt-3 text-caption text-error-text">{error}</p>}

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-sm border border-border bg-surface px-4 py-2 text-label font-medium text-text hover:bg-bg disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="rounded-sm border border-error-border bg-danger-soft px-4 py-2 text-label font-semibold text-error-text hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Working..." : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
