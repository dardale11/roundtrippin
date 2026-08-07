/* Screen 02 · Before trip — Lists (home).
   Countdown → what needs you this week → full-width category rows.
   Never place category columns side by side. */

import { useNavigate } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { ItemRow } from '@/components/ItemRow'
import { SyncBanners } from '@/components/SyncBanners'
import {
  useCategories,
  useEvents,
  useItems,
  usePhase,
  useTrip,
  useUrgentItems,
  type CategoryWithCounts,
} from '@/data/hooks'
import type { Item } from '@/data/types'
import { useUI } from '@/store/ui'
import { plural } from '@/lib/format'

export function BeforeTrip() {
  const phase = usePhase()
  const trip = useTrip()
  const categories = useCategories()
  const urgent = useUrgentItems()
  const events = useEvents()
  const firstFlight = events.find((e) => e.type === 'flight')
  const empty = categories.every((c) => c.counts.total === 0)

  if (!phase) return null

  return (
    <div className="stack">
      <SyncBanners />

      <section className="sunset countdown">
        <p className="countdown-number display">{phase.daysUntil}</p>
        <div className="grow">
          <p className="countdown-label">
            {trip?.destinations[0] ? `days until ${trip.destinations[0]}` : 'days to go'}
          </p>
          {firstFlight?.summary && (
            <p className="countdown-flight">
              <Icon name="plane-takeoff" size={16} />
              {firstFlight.summary}
            </p>
          )}
        </div>
      </section>

      {urgent.length > 0 && <UrgentCard items={urgent} />}

      <ul className="category-list">
        {categories.map((category) => (
          <li key={category.id}>
            <CategoryRow category={category} />
          </li>
        ))}
      </ul>

      {empty && (
        <p className="blank-note">
          Nothing on the lists yet. Tap the orange button to add the first thing —
          a title and a list is all it needs.
        </p>
      )}
    </div>
  )
}

function UrgentCard({ items }: { items: Item[] }) {
  const openSheet = useUI((s) => s.openSheet)
  const tint = { expiry: 'chip--accent', booking: 'chip--sea', purchase: '' } as const

  return (
    <section className="card urgent">
      <h2 className="urgent-title">
        <Icon name="alert-circle" size={19} />
        {plural(items.length, 'thing')} need you this week
      </h2>
      <div className="chip-row">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`chip chip--tap ${item.urgent ? tint[item.urgent] : ''}`}
            onClick={() => openSheet({ kind: 'item-detail', itemId: item.id })}
          >
            {item.urgentLabel ?? item.title}
          </button>
        ))}
      </div>
    </section>
  )
}

function CategoryRow({ category }: { category: CategoryWithCounts }) {
  const navigate = useNavigate()
  const openSheet = useUI((s) => s.openSheet)
  const collapsed = useUI((s) => s.collapsed)
  const toggleCollapsed = useUI((s) => s.toggleCollapsed)
  const { left, total, dueSoon } = category.counts
  const expanded = collapsed[category.id] === false

  const countLine =
    // An empty list is not a finished one — "All done" on a list you have never
    // added to reads as though the app lost your things.
    category.counts.total === 0
      ? 'Nothing yet'
      : left === 0
      ? 'All done'
      : [
          category.countStyle === 'of-total' ? `${left} left of ${total}` : `${left} left`,
          category.hint,
          dueSoon > 0 && !category.hint ? `${dueSoon} due this week` : undefined,
        ]
          .filter(Boolean)
          .join(' · ')

  return (
    <>
      <div className={`cat-row${left === 0 && total > 0 ? ' is-complete' : ''}`}>
        <button
          type="button"
          className="cat-open grow"
          onClick={() => navigate(`/category/${category.id}`)}
        >
          <span className={`badge tint-${category.tint}`}>
            <Icon name={category.icon} size={19} />
          </span>
          <span className="grow">
            <span className="cat-name">{category.name}</span>
            <span className="cat-count">{countLine}</span>
          </span>
        </button>

        {(left > 0 || total === 0) && (
          <button
            type="button"
            className="icon-btn cat-add"
            aria-label={`Add to ${category.name}`}
            onClick={() => openSheet({ kind: 'quick-add', categoryId: category.id })}
          >
            <Icon name="plus" size={21} />
          </button>
        )}

        <button
          type="button"
          className={`icon-btn cat-chevron${expanded ? ' is-open' : ''}`}
          aria-label={`${expanded ? 'Collapse' : 'Expand'} ${category.name}`}
          aria-expanded={expanded}
          onClick={() => toggleCollapsed(category.id)}
        >
          <Icon name="chevron-down" size={20} />
        </button>
      </div>

      {expanded && <CategoryPreview categoryId={category.id} />}
    </>
  )
}

/** The inline expansion under a category row — the same rows as screen 03. */
function CategoryPreview({ categoryId }: { categoryId: string }) {
  const items = useItems(categoryId)

  return (
    <div className="cat-preview card card--flush divided">
      {items.map((item) => (
        <ItemRow key={item.id} item={item} />
      ))}
    </div>
  )
}
