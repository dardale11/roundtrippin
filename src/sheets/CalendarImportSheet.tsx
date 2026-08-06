/* Screen 10 · Calendar event import.
   The candidate set stands in for a real Calendar read — externalId is what
   keeps a second import from duplicating rows once that lands.
   Recurring work meetings default to off. */

import { useState } from 'react'
import { Sheet } from '@/components/Sheet'
import { Checkbox } from '@/components/Checkbox'
import { Toggle } from '@/components/Toggle'
import type { EventType, TripEvent } from '@/data/types'
import { importEvents } from '@/data/mutations'
import { useUI } from '@/store/ui'
import { plural } from '@/lib/format'

interface Candidate {
  event: TripEvent
  secondary: string
  /** Recurring work meetings arrive unticked. */
  defaultOn: boolean
}

const ACCOUNT = 'tom@gmail.com'

const candidates: Candidate[] = [
  {
    event: {
      id: 'cal-1',
      externalId: 'gcal-ptown-ferry',
      startsAt: '2026-08-29T09:15',
      title: 'Provincetown ferry',
      type: 'ferry',
      detail: 'MacMillan Pier',
    },
    secondary: 'Sat 29 Aug · 09:15 · has location',
    defaultOn: true,
  },
  {
    event: {
      id: 'cal-2',
      externalId: 'gcal-macs-shack',
      startsAt: '2026-09-01T19:00',
      title: "Dinner — Mac's Shack",
      type: 'meal',
      detail: '91 Commercial St, Wellfleet',
    },
    secondary: 'Tue 1 Sep · 19:00 · has location',
    defaultOn: true,
  },
  {
    event: {
      id: 'cal-3',
      externalId: 'gcal-beach-permit',
      startsAt: '2026-09-03T10:00',
      title: 'Beach permit pickup',
      type: 'activity',
      detail: 'Wellfleet town hall',
    },
    secondary: 'Thu 3 Sep · 10:00',
    defaultOn: true,
  },
  {
    event: {
      id: 'cal-4',
      externalId: 'gcal-standup',
      startsAt: '2026-09-02T09:30',
      title: 'Standup',
      type: 'activity' as EventType,
    },
    secondary: 'Weekdays · 09:30 · work calendar',
    defaultOn: false,
  },
]

export function CalendarImportSheet() {
  const closeSheet = useUI((s) => s.closeSheet)
  const showToast = useUI((s) => s.showToast)
  const [picked, setPicked] = useState<Set<string>>(
    () => new Set(candidates.filter((c) => c.defaultOn).map((c) => c.event.id)),
  )
  const [keepInSync, setKeepInSync] = useState(true)

  const toggle = (id: string) =>
    setPicked((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const importPicked = async () => {
    const chosen = candidates.filter((c) => picked.has(c.event.id)).map((c) => c.event)
    const added = await importEvents(chosen)
    closeSheet()
    showToast({
      message:
        added === chosen.length
          ? `${plural(added, 'event')} added to the timeline`
          : `${plural(added, 'event')} added · ${chosen.length - added} already there`,
    })
  }

  return (
    <Sheet open onDismiss={closeSheet} label="Import from Calendar">
      <h2 className="display sheet-display">Import from Calendar</h2>
      <p className="meta sheet-sub">
        {plural(candidates.length, 'event')} found in {ACCOUNT} between 22 Aug and 12 Sep
      </p>

      <ul className="import-list">
        {candidates.map(({ event, secondary }) => {
          const on = picked.has(event.id)
          return (
            <li key={event.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={on}
                className={`import-row${on ? ' is-on' : ''}`}
                onClick={() => toggle(event.id)}
              >
                <Checkbox decorative shape="square" checked={on} />
                <span className="grow">
                  <span className="import-title">{event.title}</span>
                  <span className="import-secondary">{secondary}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <div className="row toggle-row">
        <span className="grow import-title">Keep in sync with Calendar</span>
        <Toggle on={keepInSync} onChange={setKeepInSync} label="Keep in sync with Calendar" />
      </div>

      <button
        type="button"
        className="btn btn--primary btn--block btn--lg sheet-save"
        disabled={picked.size === 0}
        onClick={() => void importPicked()}
      >
        Import {plural(picked.size, 'event')}
      </button>
    </Sheet>
  )
}
