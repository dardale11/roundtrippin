/* Screen 07 · Item detail.
   Read and act on an item without entering an edit form — the links are here,
   not behind Edit. */

import { Sheet } from '@/components/Sheet'
import { Icon } from '@/components/Icon'
import { useCategory, useItem, useMember } from '@/data/hooks'
import { deleteItem, toggleItem } from '@/data/mutations'
import { useUI } from '@/store/ui'
import { dueLabel } from '@/lib/format'
import { hostOf, mapsUrl } from '@/lib/links'

export function ItemDetailSheet({ itemId }: { itemId: string }) {
  const item = useItem(itemId)
  const category = useCategory(item?.categoryId)
  const assignee = useMember(item?.assigneeId)
  const closeSheet = useUI((s) => s.closeSheet)
  const openSheet = useUI((s) => s.openSheet)
  const showToast = useUI((s) => s.showToast)

  if (!item) return null

  const completeLabel = item.done
    ? 'Mark not done'
    : category?.icon === 'ticket'
      ? 'Mark booked'
      : category?.icon === 'shopping-basket'
        ? 'Mark bought'
        : 'Mark done'

  return (
    <Sheet open onDismiss={closeSheet} label={item.title}>
      <div className="row sheet-head">
        <p className="grow detail-kicker">
          {category && <Icon name={category.icon} size={16} />}
          {[category?.name, item.group].filter(Boolean).join(' · ')}
        </p>
        <button
          type="button"
          className="icon-btn"
          aria-label="Close"
          onClick={closeSheet}
        >
          <Icon name="x" size={20} />
        </button>
      </div>

      <h2 className="display detail-title">{item.title}</h2>

      <div className="chip-row detail-chips">
        {item.dueAt && <span className="chip chip--accent">{dueLabel(item.dueAt)}</span>}
        {assignee && <span className="chip">{assignee.name}</span>}
        {item.alsoOn && <span className="chip chip--sage">Also on {item.alsoOn}</span>}
      </div>

      {item.note && <p className="note-block">{item.note}</p>}

      <div className="link-rows">
        {item.location && (
          <a
            className="link-row link-row--sea"
            href={mapsUrl(item.location.label, item.location.lat && item.location.lng
              ? { lat: item.location.lat, lng: item.location.lng }
              : undefined)}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="map-pin" size={19} />
            <span className="grow truncate">{item.location.label} · Open in Maps</span>
            <Icon name="chevron-right" size={18} />
          </a>
        )}
        {item.sourceUrl && (
          <a className="link-row" href={item.sourceUrl} target="_blank" rel="noreferrer">
            <Icon name="external-link" size={19} />
            <span className="grow truncate">
              {item.sourceLabel ?? hostOf(item.sourceUrl)}
            </span>
            <Icon name="chevron-right" size={18} />
          </a>
        )}
      </div>

      <div className="row detail-actions">
        <button
          type="button"
          className="btn btn--sage detail-primary"
          onClick={() => {
            void toggleItem(item)
            closeSheet()
          }}
        >
          <Icon name="check" size={19} /> {completeLabel}
        </button>
        <button
          type="button"
          className="round-btn"
          aria-label="Edit"
          onClick={() => openSheet({ kind: 'item-form', itemId: item.id })}
        >
          <Icon name="pencil" size={19} />
        </button>
        <button
          type="button"
          className="round-btn round-btn--danger"
          aria-label="Delete"
          onClick={() => {
            void deleteItem(item.id)
            closeSheet()
            showToast({ message: `${item.title} deleted` })
          }}
        >
          <Icon name="trash-2" size={19} />
        </button>
      </div>
    </Sheet>
  )
}
