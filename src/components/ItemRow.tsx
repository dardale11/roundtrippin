/* A list row. Tapping the checkbox or dragging the row right past ~40% marks it
   done; long-press opens the reorder menu (drag is never the only way).
   Completion is optimistic and local-first. */

import { useRef, useState, type PointerEvent } from 'react'
import { Icon } from './Icon'
import { Avatar } from './Avatar'
import { Checkbox } from './Checkbox'
import type { Item } from '@/data/types'
import { useMember } from '@/data/hooks'
import { moveItem, toggleItem } from '@/data/mutations'
import { useUI } from '@/store/ui'

interface ItemRowProps {
  item: Item
  /** Hidden on Buy/Documents where the whole list belongs to everyone. */
  showAvatar?: boolean
}

const COMMIT_FRACTION = 0.4

export function ItemRow({ item, showAvatar = true }: ItemRowProps) {
  const assignee = useMember(item.assigneeId)
  const openSheet = useUI((s) => s.openSheet)
  const highlightId = useUI((s) => s.highlightId)

  const [drag, setDrag] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const startX = useRef<number | null>(null)
  const row = useRef<HTMLDivElement>(null)
  const longPress = useRef<ReturnType<typeof setTimeout>>()

  const commitAt = (row.current?.offsetWidth ?? 320) * COMMIT_FRACTION

  const onPointerDown = (e: PointerEvent) => {
    if (item.done) return
    startX.current = e.clientX
    longPress.current = setTimeout(() => {
      startX.current = null
      setDrag(0)
      setMenuOpen(true)
    }, 500)
  }

  const onPointerMove = (e: PointerEvent) => {
    if (startX.current === null) return
    const dx = e.clientX - startX.current
    if (Math.abs(dx) > 6) clearTimeout(longPress.current)
    setDrag(Math.max(0, dx))
  }

  const onPointerUp = () => {
    clearTimeout(longPress.current)
    if (startX.current === null) return
    startX.current = null
    if (drag > commitAt) void toggleItem(item)
    setDrag(0)
  }

  const meta = [
    assignee?.name,
    item.note && item.note.length < 40 ? item.note.toLowerCase() : undefined,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <div
      ref={row}
      className={`item-row${item.done ? ' is-done' : ''}${
        highlightId === item.id ? ' is-new' : ''
      }`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <Checkbox checked={item.done} onChange={() => void toggleItem(item)} label={item.title} />

      <button
        type="button"
        className="item-open grow"
        onClick={() => openSheet({ kind: 'item-detail', itemId: item.id })}
      >
        <span className="item-title">{item.title}</span>
        {/* A completed row drops its meta but keeps the pending-sync glyph. */}
        {((!item.done && (meta || item.alsoOn)) || item.pendingSync) && (
          <span className="item-meta">
            {!item.done && meta}
            {!item.done && item.alsoOn && (
              <span className="item-also">
                {meta && ' · '}
                Also on {item.alsoOn}
              </span>
            )}
            {item.pendingSync && (
              <span className="item-pending">
                <Icon name="clock" size={12} /> pending sync
              </span>
            )}
          </span>
        )}
      </button>

      {showAvatar && <Avatar member={assignee} />}

      {/* Swipe-to-complete: a sage panel sliding in from the right edge. */}
      {drag > 0 && (
        <div className="swipe-done" style={{ width: Math.min(drag, 160) }}>
          <Icon name="check" size={19} />
          <span>Done</span>
        </div>
      )}

      {menuOpen && (
        <div className="row-menu" role="menu">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              void moveItem(item, -1)
              setMenuOpen(false)
            }}
          >
            <Icon name="arrow-up" size={17} /> Move up
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              void moveItem(item, 1)
              setMenuOpen(false)
            }}
          >
            <Icon name="chevron-down" size={17} /> Move down
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              openSheet({ kind: 'item-form', itemId: item.id })
              setMenuOpen(false)
            }}
          >
            <Icon name="pencil" size={17} /> Edit
          </button>
          <button type="button" role="menuitem" onClick={() => setMenuOpen(false)}>
            <Icon name="x" size={17} /> Cancel
          </button>
        </div>
      )}
    </div>
  )
}
