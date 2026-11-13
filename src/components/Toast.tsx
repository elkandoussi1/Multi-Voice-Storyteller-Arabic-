import type { ToastState } from '../hooks/useToast';
import { Icon } from './Icon';

interface ToastProps {
  toast: ToastState | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      className={`toast toast--${toast.tone}`}
      role="status"
      aria-live="polite"
    >
      <span className="toast-icon">
        <Icon
          name={
            toast.tone === 'success'
              ? 'check'
              : toast.tone === 'error'
                ? 'warning'
                : 'info'
          }
          size={18}
        />
      </span>
      <span className="toast-message">{toast.message}</span>
      <button
        type="button"
        className="toast-close"
        onClick={onDismiss}
        aria-label="إغلاق التنبيه"
      >
        <Icon name="close" size={15} />
      </button>
    </div>
  );
}
