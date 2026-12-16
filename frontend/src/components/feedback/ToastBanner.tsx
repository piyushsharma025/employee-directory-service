import type { ToastMessage } from "../../types/employee";

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  if (!toast) return null;

  const isSuccess = toast.type === "success";

  return (
    <div
      className={`toast ${isSuccess ? "toast--success" : "toast--error"}`}
      role="alert"
      aria-live="assertive"
    >
      <span>{toast.text}</span>
      <button
        type="button"
        className="toast__close"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  );
}
