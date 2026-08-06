/* Bottom sheet. Dismissed by dragging down or tapping the backdrop; a sheet
   with unsaved edits asks before discarding. 280ms cubic-bezier(.32,.72,0,1). */

import { useEffect, useRef, useState, type ReactNode, type PointerEvent } from 'react'

interface SheetProps {
  open: boolean
  onDismiss: () => void
  /** Asked before dismissing when the sheet holds edits. Return true to close. */
  confirmDismiss?: () => boolean
  /** 'auto' hugs its content (Quick Add); 'full' pins 34px from the top. */
  size?: 'auto' | 'full'
  label: string
  /** Pinned above the scroll area. */
  header?: ReactNode
  /** Pinned below it — a save bar must never scroll away. */
  footer?: ReactNode
  children: ReactNode
}

const DISMISS_AFTER = 90

export function Sheet({
  open,
  onDismiss,
  confirmDismiss,
  size = 'auto',
  label,
  header,
  footer,
  children,
}: SheetProps) {
  const [drag, setDrag] = useState(0)
  const start = useRef<number | null>(null)
  const panel = useRef<HTMLDivElement>(null)

  const tryDismiss = () => {
    if (confirmDismiss && !confirmDismiss()) return
    onDismiss()
  }

  useEffect(() => {
    if (!open) {
      setDrag(0)
      return
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') tryDismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!open) return null

  const onPointerDown = (e: PointerEvent) => {
    start.current = e.clientY
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
  }

  const onPointerMove = (e: PointerEvent) => {
    if (start.current === null) return
    setDrag(Math.max(0, e.clientY - start.current))
  }

  const onPointerUp = () => {
    if (start.current === null) return
    start.current = null
    if (drag > DISMISS_AFTER) tryDismiss()
    else setDrag(0)
  }

  return (
    <div className="sheet-layer">
      <button className="sheet-scrim" aria-label="Close" onClick={tryDismiss} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`sheet sheet--${size}`}
        style={{
          transform: drag ? `translateY(${drag}px)` : undefined,
          transition: start.current === null ? undefined : 'none',
        }}
      >
        <div
          className="sheet-grab"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <span />
        </div>
        {header && <div className="sheet-pinned sheet-pinned--top">{header}</div>}
        <div className="sheet-body">{children}</div>
        {footer && <div className="sheet-pinned sheet-pinned--bottom">{footer}</div>}
      </div>
    </div>
  )
}
