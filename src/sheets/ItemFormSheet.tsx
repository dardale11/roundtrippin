/* Screen 06 · More-details item form.
   Full-height sheet, labels above inputs, validation inline under the offending
   field, Save pinned to the bottom so the keyboard never buries it. Unsaved
   edits survive dismissal as a draft. */

import { useEffect, useState } from 'react'
import { Sheet } from '@/components/Sheet'
import { Icon } from '@/components/Icon'
import { useCategories, useItem, usePhase } from '@/data/hooks'
import { addItem, updateItem } from '@/data/mutations'
import { useUI } from '@/store/ui'
import { dayMonth, parse } from '@/lib/format'

interface ItemFormSheetProps {
  itemId?: string
  categoryId?: string
  draftTitle?: string
}

interface Draft {
  title: string
  categoryId: string
  date: string
  time: string
  location: string
  note: string
  sourceUrl: string
}

const empty: Draft = {
  title: '',
  categoryId: '',
  date: '',
  time: '',
  location: '',
  note: '',
  sourceUrl: '',
}

const draftKey = (itemId?: string) => `rt.draft.${itemId ?? 'new'}`

export function ItemFormSheet({ itemId, categoryId, draftTitle }: ItemFormSheetProps) {
  const item = useItem(itemId)
  const categories = useCategories()
  const phase = usePhase()
  const closeSheet = useUI((s) => s.closeSheet)
  const showToast = useUI((s) => s.showToast)
  const highlight = useUI((s) => s.highlight)

  const [draft, setDraft] = useState<Draft>(() => {
    const stored = localStorage.getItem(draftKey(itemId))
    if (stored) return { ...empty, ...(JSON.parse(stored) as Partial<Draft>) }
    return { ...empty, title: draftTitle ?? '', categoryId: categoryId ?? '' }
  })
  const [touchedDate, setTouchedDate] = useState(false)

  // Hydrate from the item once Dexie has it, unless a draft already won.
  useEffect(() => {
    if (!item || localStorage.getItem(draftKey(itemId))) return
    const due = item.dueAt ? parse(item.dueAt) : null
    setDraft({
      title: item.title,
      categoryId: item.categoryId,
      date: item.dueAt?.split('T')[0] ?? '',
      time: due && item.dueAt?.includes('T') ? item.dueAt.split('T')[1].slice(0, 5) : '',
      location: item.location?.label ?? '',
      note: item.note ?? '',
      sourceUrl: item.sourceUrl ?? '',
    })
  }, [item, itemId])

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => {
      const next = { ...d, [key]: value }
      localStorage.setItem(draftKey(itemId), JSON.stringify(next))
      return next
    })

  // Preparation lists are the ones that have to be finished before departure.
  const draftCategory = categories.find((c) => c.id === draft.categoryId)
  const isPrep =
    draftCategory?.icon === 'clipboard-check' || draftCategory?.icon === 'file-text'
  const dateError =
    isPrep && draft.date && phase && parse(draft.date) >= phase.starts
      ? `Pick a date before you fly on ${dayMonth(phase.starts)}`
      : undefined

  const valid = draft.title.trim() !== '' && draft.categoryId !== '' && !dateError

  const save = async () => {
    if (!valid) return
    const dueAt = draft.date ? `${draft.date}T${draft.time || '09:00'}` : undefined
    const patch = {
      title: draft.title.trim(),
      categoryId: draft.categoryId,
      dueAt,
      location: draft.location ? { label: draft.location } : undefined,
      note: draft.note || undefined,
      sourceUrl: draft.sourceUrl || undefined,
    }

    if (itemId) {
      await updateItem(itemId, patch)
      highlight(itemId)
    } else {
      const id = await addItem(patch)
      highlight(id)
    }

    localStorage.removeItem(draftKey(itemId))
    closeSheet()
    showToast({ message: itemId ? 'Item updated' : 'Item added' })
  }

  return (
    <Sheet
      open
      size="full"
      onDismiss={closeSheet}
      label="Item details"
      header={
        <div className="row form-bar">
          <button type="button" className="btn btn--ghost" onClick={closeSheet}>
            Cancel
          </button>
          <h2 className="grow form-title">Item details</h2>
          <button
            type="button"
            className="btn btn--ghost"
            disabled={!valid}
            onClick={() => void save()}
          >
            Save
          </button>
        </div>
      }
      footer={
        <div className="row form-footer">
          <span className="meta grow">Draft kept if you leave</span>
          <button
            type="button"
            className="btn btn--primary form-save"
            disabled={!valid}
            onClick={() => void save()}
          >
            Save item
          </button>
        </div>
      }
    >
      <div className="form-fields">
        <label className="field">
          <span className="label">Title</span>
          <input
            className="input"
            value={draft.title}
            autoFocus={!draft.title}
            onChange={(e) => set('title', e.target.value)}
          />
        </label>

        <div className="field">
          <span className="label">Category</span>
          <div className="chip-row">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={draft.categoryId === c.id}
                className="chip chip--tap chip--pick-sage"
                onClick={() => set('categoryId', c.id)}
              >
                <Icon name={c.icon} size={17} />
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <div className="field-pair">
          <label className="field grow">
            <span className="label">Due date</span>
            <input
              type="date"
              className="input"
              value={draft.date}
              onBlur={() => setTouchedDate(true)}
              onChange={(e) => set('date', e.target.value)}
            />
          </label>
          <label className="field grow">
            <span className="label">Time</span>
            <input
              type="time"
              className="input"
              value={draft.time}
              onChange={(e) => set('time', e.target.value)}
            />
          </label>
        </div>

        {dateError && (touchedDate || draft.date) && (
          <p className="error">
            <Icon name="alert-circle" size={15} />
            {dateError}
          </p>
        )}

        <div className="field">
          <span className="label">Location</span>
          <div className="input-with-action">
            <input
              className="input"
              value={draft.location}
              placeholder="Where?"
              aria-label="Location"
              onChange={(e) => set('location', e.target.value)}
            />
            <button
              type="button"
              className="in-field-btn"
              aria-label="Use current location"
              onClick={() =>
                navigator.geolocation?.getCurrentPosition((pos) =>
                  set(
                    'location',
                    `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`,
                  ),
                )
              }
            >
              <Icon name="locate-fixed" size={19} />
            </button>
          </div>
        </div>

        <label className="field">
          <span className="label">Note</span>
          <textarea
            className="input input--tall"
            value={draft.note}
            placeholder="Anything worth remembering"
            onChange={(e) => set('note', e.target.value)}
          />
        </label>

        <div className="field">
          <span className="label">Source link</span>
          <div className="input-with-action">
            <span className="in-field-icon">
              <Icon name="link" size={17} />
            </span>
            <input
              className="input input--leading"
              type="url"
              inputMode="url"
              value={draft.sourceUrl}
              placeholder="https://"
              aria-label="Source link"
              onChange={(e) => set('sourceUrl', e.target.value)}
            />
          </div>
        </div>
      </div>
    </Sheet>
  )
}
