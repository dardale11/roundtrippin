/* Screen 04 · Timeline.
   One vertical chronological list grouped by day. No rails, no coloured
   spines — the sticky day header does the work. */

import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { useEventDays, useEvents, usePhase } from '@/data/hooks'
import type { EventType, TripEvent } from '@/data/types'
import { useNow } from '@/lib/clock'
import { dateRange, dayKey, parse, plural, time, weekdayDayMonth } from '@/lib/format'
import { useUI } from '@/store/ui'

const typeIcon: Record<EventType, string> = {
  flight: 'plane-takeoff',
  stay: 'bed-double',
  activity: 'ticket',
  meal: 'utensils',
  ferry: 'ship',
  transit: 'navigation',
}

export function TimelineScreen() {
  const days = useEventDays()
  const events = useEvents()
  const phase = usePhase()
  const openSheet = useUI((s) => s.openSheet)
  const now = useNow()
  const [params] = useSearchParams()
  const todayRef = useRef<HTMLElement>(null)

  const today = dayKey(now)

  // Deep link from the daily summary notification: /timeline?day=today.
  useEffect(() => {
    if (params.get('day') === 'today') {
      todayRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [params, days.length])

  return (
    <>
      <header className="trip-header">
        <div className="grow">
          <h1 className="display trip-title">Timeline</h1>
          {phase && (
            <p className="trip-meta">
              {dateRange(phase.starts, phase.ends)} · {plural(events.length, 'event')}
            </p>
          )}
        </div>
        <button
          type="button"
          className="icon-btn icon-btn--tinted"
          aria-label="Import from Calendar"
          onClick={() => openSheet({ kind: 'calendar-import' })}
        >
          <Icon name="calendar-plus" size={20} />
        </button>
      </header>

      <div className="screen screen--nav timeline">
        {days.length === 0 && (
          <p className="blank-note blank-note--inset">
            Nothing booked yet. Add flights, stays and anything with a time on it —
            or import what is already in your calendar with the button above.
          </p>
        )}
        {days.map((day) => (
          <section key={day.key} ref={day.key === today ? todayRef : undefined}>
            <h2 className={`day-header${day.key === today ? ' is-today' : ''}`}>
              <span className="day-date">{weekdayDayMonth(day.date)}</span>
              <span className="day-caption">{day.caption}</span>
            </h2>
            <ul className="day-events">
              {day.events.map((event) => (
                <li key={event.id}>
                  <EventRow event={event} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}

function EventRow({ event }: { event: TripEvent }) {
  const openSheet = useUI((s) => s.openSheet)
  return (
    <div className="event">
      <span className="event-time">{time(parse(event.startsAt))}</span>
      <div className="card event-card">
        <p
          className="event-title event-title--tap"
          role="button"
          tabIndex={0}
          onClick={() => openSheet({ kind: 'event-form', eventId: event.id })}
          onKeyDown={(e) =>
            e.key === 'Enter' && openSheet({ kind: 'event-form', eventId: event.id })
          }
        >
          <Icon name={typeIcon[event.type]} size={19} className={`type type--${event.type}`} />
          {event.title}
        </p>
        {(event.detail ?? event.location) && (
          <p className="event-detail">{event.detail ?? event.location}</p>
        )}
        {event.actions && event.actions.length > 0 && (
          <div className="chip-row event-actions">
            {event.actions.map((action) => (
              <a
                key={action.label}
                className={`chip chip--${action.kind}`}
                href={action.url}
                target="_blank"
                rel="noreferrer"
              >
                <Icon name={actionIcon(action.label)} size={16} />
                {action.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function actionIcon(label: string): string {
  if (label === 'Flight status') return 'radar'
  if (label === 'Confirmation') return 'mail'
  if (label.includes('Maps') || label === 'Directions') return 'map-pin'
  if (label === 'Tickets') return 'ticket'
  return 'external-link'
}
