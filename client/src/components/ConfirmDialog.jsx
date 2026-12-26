import { Loader2 } from "lucide-react";
import Modal from "./Modal";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Потвърди",
  cancelLabel = "Отказ",
  tone = "primary",
  loading = false,
  onConfirm,
  onClose,
}) {
  return (
    <Modal open={open} onClose={loading ? () => {} : onClose} title={title} size="max-w-md">
      <p className="text-sm leading-relaxed text-ink-700">{message}</p>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
          {cancelLabel}
        </button>
        <button
          type="button"
          className={`btn ${tone === "danger" ? "btn-danger" : "btn-primary"}`}
          onClick={onConfirm}
          disabled={loading}
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
