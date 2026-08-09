/* Add or edit something on the timeline — a flight, a check-in, a ferry, a
   dinner. Anything with a time on it. */

import { useEffect, useState } from 'react'
import { Sheet } from '@/components/Sheet'
import { Icon } from '@/components/Icon'
import { useEvents } from '@/data/hooks'
import { deleteEvent, saveEvent } from '@/data/mutations'
import type { EventType, SourceAction } from '@/data/types'
import { useUI } from '@/store/ui'
import { dayKey, parse } from '@/lib/format'
import { useNow } from '@/lib/clock'

const TYPES: { id: EventType; label: string; icon: string }[] = [
  { id: 'flight', label: 'Flight', icon: 'plane-takeoff' },
  { id: 'stay', label: 'Check in/out', icon: 'bed-double' },
  { id: 'activity', label: 'Activity', icon: 'ticket' },
  { id: 'meal', label: 'Food', icon: 'utensils' },
  { id: 'ferry', label: 'Boat', icon: 'ship' },
  { id: 'transit', label: 'Travel', icon: 'navigation' },
]

export function EventFormSheet({ eventId }: { eventId?: string }) {
  const events = useEvents()
  const existing = events.find((e) => e.id === eventId)
  const closeSheet = useUI((s) => s.closeSheet)
  const showToast = useUI((s) => s.showToast)
  const now = useNow()

  const [title, setTitle] = useState('')
  const [type, setType] = useState<EventType>('activity')
  const [date, setDate] = useState(dayKey(now))
  const [time, setTime] = useState('09:00')
  const [detail, setDetail] = useState('')
  const [location, setLocation] = useState('')
  const [url, setUrl] = useState('')

  useEffect(() => {
    if (!existing) return
    const at = parse(existing.startsAt)
    setTitle(existing.title)
    setType(existing.type)
    setDate(dayKey(at))
    setTime(existing.startsAt.split('T')[1]?.slice(0, 5) ?? '09:00')
    setDetail(existing.detail ?? '')
    setLocation(existing.location ?? '')
    setUrl(existing.actions?.[0]?.url ?? '')
  }, [existing?.id])

  const valid = title.trim() !== '' && date !== ''

  const save = async () => {
    if (!valid) return
    const actions: SourceAction[] = []
    if (location.trim()) {
      actions.push({
        label: 'Open in Maps',
        url: `https://maps.apple.com/?q=${encodeURIComponent(location.trim())}`,
        kind: 'sea',
      })
    }
    if (url.trim()) {
      actions.push({ label: 'Booking', url: url.trim(), kind: 'neutral' })
    }

    await saveEvent({
      id: existing?.id,
      title: title.trim(),
      type,
      startsAt: `${date}T${time || '09:00'}`,
      detail: detail.trim() || undefined,
      location: location.trim() || undefined,
      actions: actions.length > 0 ? actions : undefined,
    })
    closeSheet()
    showToast({ message: existing ? 'Event updated' : 'Added to the timeline' })
  }

  return (
    <Sheet
      open
      size="full"
      onDismiss={closeSheet}
      label={existing ? 'Edit event' : 'Add to timeline'}
      header={
        <div className="row form-bar">
          <button type="button" className="btn btn--ghost" onClick={closeSheet}>
            Cancel
          </button>
          <h2 className="grow form-title">{existing ? 'Edit event' : 'Add to timeline'}</h2>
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
          {existing ? (
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                if (window.confirm(`Remove "${existing.title}" from the timeline?`)) {
                  void deleteEvent(existing.id)
                  closeSheet()
                }
              }}
            >
              <Icon name="trash-2" size={18} /> Delete
            </button>
          ) : (
            <span className="grow" />
          )}
          <button
            type="button"
            className="btn btn--primary form-save"
            disabled={!valid}
            onClick={() => void save()}
          >
            Save
          </button>
        </div>
      }
    >
      <div className="form-fields">
        <label className="field">
          <span className="label">What is it?</span>
          <input
            className="input"
            value={title}
            autoFocus
            placeholder="BA213 to Athens"
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>

        <div className="field">
          <span className="label">Kind</span>
          <div className="chip-row">
            {TYPES.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={type === option.id}
                className="chip chip--tap chip--pick-sage"
                onClick={() => setType(option.id)}
              >
                <Icon name={option.icon} size={17} />
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field-pair">
          <label className="field grow">
            <span className="label">Date</span>
            <input
              type="date"
              className="input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <label className="field grow">
            <span className="label">Time</span>
            <input
              type="time"
              className="input"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </label>
        </div>

        <label className="field">
          <span className="label">Detail</span>
          <input
            className="input"
            value={detail}
            placeholder="Terminal 5 · seats 24A/B"
            onChange={(e) => setDetail(e.target.value)}
          />
        </label>

        <label className="field">
          <span className="label">Place</span>
          <input
            className="input"
            value={location}
            placeholder="Adds an Open in Maps button"
            onChange={(e) => setLocation(e.target.value)}
          />
        </label>

        <label className="field">
          <span className="label">Booking link</span>
          <input
            className="input"
            type="url"
            inputMode="url"
            value={url}
            placeholder="https://"
            onChange={(e) => setUrl(e.target.value)}
          />
        </label>
      </div>
    </Sheet>
  )
}
