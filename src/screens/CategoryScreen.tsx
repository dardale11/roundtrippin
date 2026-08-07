/* Screen 03 · A category expanded.
   Segmented filter by traveller, items grouped into sub-lists, one card per
   group, sticky "Add to …" at the bottom. */

import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { ItemRow } from '@/components/ItemRow'
import { ScreenHeader } from '@/components/ScreenHeader'
import { useCategory, useItems, useMembers } from '@/data/hooks'
import type { Item } from '@/data/types'
import { useUI } from '@/store/ui'

export function CategoryScreen() {
  const { categoryId } = useParams()
  const category = useCategory(categoryId)
  const items = useItems(categoryId)
  const members = useMembers()
  const openSheet = useUI((s) => s.openSheet)
  const [who, setWho] = useState<string>('everyone')

  if (!category) return null

  const visible = who === 'everyone' ? items : items.filter((i) => i.assigneeId === who)
  const left = items.filter((i) => !i.done).length
  const countLine =
    left === 0
      ? 'All done'
      : category.countStyle === 'of-total'
        ? `${left} left of ${items.length}`
        : `${left} left`

  // Seeded groups first, then anything that turned up without one.
  const groupNames = [
    ...category.groups.filter((g) => visible.some((i) => i.group === g)),
    ...[...new Set(visible.map((i) => i.group))]
      .filter((g): g is string => Boolean(g) && !category.groups.includes(g as string))
      .sort(),
  ]
  const ungrouped = visible.filter((i) => !i.group)

  return (
    <>
      <ScreenHeader
        title={category.name}
        subtitle={countLine}
        action={
          <button type="button" className="icon-btn icon-btn--tinted" aria-label="More">
            <Icon name="ellipsis" size={20} />
          </button>
        }
      />

      <div className="screen screen--sticky">
        <div className="segmented" role="tablist" aria-label="Filter by traveller">
          {[{ id: 'everyone', name: 'Everyone' }, ...members].map((option) => (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={who === option.id}
              className="segment"
              onClick={() => setWho(option.id)}
            >
              {option.name}
            </button>
          ))}
        </div>

        {groupNames.map((group) => (
          <Group
            key={group}
            name={group}
            items={visible.filter((i) => i.group === group)}
          />
        ))}
        {ungrouped.length > 0 && <Group items={ungrouped} />}

        {visible.length === 0 && (
          <p className="empty">
            {items.length === 0
              ? `Nothing on ${category.name} yet.`
              : `Nothing here for ${members.find((m) => m.id === who)?.name}.`}
          </p>
        )}

        {items.length > 0 && (
          <p className="list-hint">Swipe a row to complete · long-press to reorder</p>
        )}
      </div>

      <div className="sticky-bottom">
        <button
          type="button"
          className="btn btn--primary btn--block btn--lg"
          onClick={() => openSheet({ kind: 'quick-add', categoryId: category.id })}
        >
          <Icon name="plus" size={21} strokeWidth={3.25} /> Add to {category.name}
        </button>
      </div>
    </>
  )
}

function Group({ name, items }: { name?: string; items: Item[] }) {
  return (
    <section className="group">
      {name && <h2 className="kicker group-header">{name}</h2>}
      <div className="card card--flush divided">
        {items.map((item) => (
          <ItemRow key={item.id} item={item} />
        ))}
      </div>
    </section>
  )
}
