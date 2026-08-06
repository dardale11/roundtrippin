/* Compact trip header. Before the trip it names the trip and its dates; during
   the trip it names the leg we are on and which day we are up to. The single
   button on the right opens Trip settings — settings is never a nav tab. */

import { useNavigate } from 'react-router-dom'
import { Icon } from './Icon'
import { StatusPill } from './StatusPill'
import { useCurrentStay, useMembers, usePhase, useTrip } from '@/data/hooks'
import { useNow } from '@/lib/clock'
import { dateRange, weekdayDayMonth } from '@/lib/format'

export function TripHeader() {
  const navigate = useNavigate()
  const trip = useTrip()
  const phase = usePhase()
  const stay = useCurrentStay()
  const members = useMembers()
  const now = useNow()

  if (!trip || !phase) return null

  const during = phase.phase === 'during'
  const title = during ? (stay?.region ?? trip.name) : trip.name

  return (
    <header className="trip-header">
      <div className="grow">
        <h1 className="display trip-title truncate">{title}</h1>
        <p className="trip-meta">
          {during ? (
            <>
              Day {phase.dayOfTrip} of {phase.totalDays} · {weekdayDayMonth(now)}
              {' · '}
              <StatusPill />
            </>
          ) : (
            <>
              {dateRange(phase.starts, phase.ends)} ·{' '}
              {members
                .map((m) => m.name)
                .join(', ')
                .replace(/, ([^,]*)$/, ' & $1')}
            </>
          )}
        </p>
      </div>

      <button
        type="button"
        className="icon-btn icon-btn--tinted"
        aria-label="Trip settings"
        onClick={() => navigate('/settings')}
      >
        <Icon name="settings-2" size={20} />
      </button>
    </header>
  )
}
