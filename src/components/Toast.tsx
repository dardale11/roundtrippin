/* The Undo toast shown after a save. Sits above the bottom nav. */

import { useUI } from '@/store/ui'

export function Toast() {
  const toast = useUI((s) => s.toast)
  const dismiss = useUI((s) => s.dismissToast)
  if (!toast) return null

  return (
    <div className="toast" role="status">
      <span className="grow truncate">{toast.message}</span>
      {toast.actionLabel && (
        <button
          type="button"
          className="toast-action"
          onClick={() => {
            toast.onAction?.()
            dismiss()
          }}
        >
          {toast.actionLabel}
        </button>
      )}
    </div>
  )
}
