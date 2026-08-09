/* Trip settings — pushed from the header button, never a nav tab.
   The demo block at the bottom is the only way to reach the during-trip and
   sync screens before 22 August actually arrives; it moves the app clock and
   the pretend connection, nothing else. */

import { useNavigate } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { ScreenHeader } from '@/components/ScreenHeader'
import { usePhase, useTrip, useTripLink } from '@/data/hooks'
import { flushQueue } from '@/data/mutations'
import { clearAll, loadDemoTrip } from '@/data/db'
import { isSimulated, setSimulatedNow } from '@/lib/clock'
import { dateRange } from '@/lib/format'
import { useUI, type Connection } from '@/store/ui'

/** Mid-trip, mid-morning on Cape Cod — the moment screens 08–09 were drawn at. */
const DURING_TRIP_MOMENT = new Date(2026, 8, 2, 11, 50)

export function SettingsScreen() {
  const navigate = useNavigate()
  const trip = useTrip()
  const phase = usePhase()
  const link = useTripLink()
  const demoConnection = useUI((s) => s.demoConnection)
  const setConnection = useUI((s) => s.setConnection)

  const connections: { id: Connection | null; label: string }[] = [
    { id: null, label: 'Live' },
    { id: 'offline', label: 'Offline' },
    { id: 'error', label: "Can't sync" },
  ]

  return (
    <>
      <ScreenHeader compact title="Back" />

      <div className="screen screen--nav">
        <div className="stack">
          <div>
            <h1 className="display screen-display">{trip?.name}</h1>
            {phase && (
              <p className="meta">
                {dateRange(phase.starts, phase.ends)} ·{' '}
                {phase.phase === 'before'
                  ? `${phase.daysUntil} days to go`
                  : phase.phase === 'during'
                    ? `Day ${phase.dayOfTrip} of ${phase.totalDays}`
                    : 'Trip finished'}
              </p>
            )}
          </div>

          <div className="card card--flush divided">
            <SettingsRow
              icon="pencil"
              label="Trip details"
              value="Name, dates, who is coming"
              onClick={() => navigate('/settings/trip')}
            />
            <SettingsRow
              icon="bed-double"
              label="Stays"
              value="Addresses, door codes, wifi"
              onClick={() => navigate('/stays')}
            />
            <SettingsRow
              icon="list"
              label="Lists"
              value="Rename, add or remove"
              onClick={() => navigate('/settings/lists')}
            />
            <SettingsRow
              icon="share-2"
              label="Travel together"
              value={link ? 'Shared · syncing' : 'On this device only'}
              onClick={() => navigate('/settings/invite')}
            />
            <SettingsRow
              icon="bell"
              label="Reminders"
              value="3 on"
              onClick={() => navigate('/settings/reminders')}
            />
            <SettingsRow
              icon="calendar"
              label="New trip"
              value="Replaces this one"
              onClick={() => navigate('/new')}
            />
            <SettingsRow
              icon="trash-2"
              label="Clear everything"
              value="Delete this trip from the device"
              onClick={() => {
                if (
                  window.confirm(
                    `Delete "${trip?.name}" and everything in it from this device? This cannot be undone.`,
                  )
                ) {
                  void clearAll().then(() => {
                    localStorage.removeItem('rt.trip-link')
                    window.location.href = import.meta.env.BASE_URL
                  })
                }
              }}
            />
          </div>

          <section className="card demo">
            <h2 className="kicker">Demo controls</h2>
            <p className="meta demo-note">
              The trip phase is derived from its dates. Move the clock to see the
              during-trip screens.
            </p>

            <div className="chip-row">
              <button
                type="button"
                aria-pressed={!isSimulated()}
                className="chip chip--tap chip--pick-accent"
                onClick={() => setSimulatedNow(null)}
              >
                Today
              </button>
              <button
                type="button"
                aria-pressed={isSimulated()}
                className="chip chip--tap chip--pick-accent"
                onClick={() => setSimulatedNow(DURING_TRIP_MOMENT)}
              >
                Mid-trip · 2 Sep
              </button>
            </div>

            <p className="label demo-label">Connection</p>
            <div className="chip-row">
              {connections.map((option) => (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={demoConnection === option.id}
                  className="chip chip--tap chip--pick-sage"
                  onClick={() => {
                    setConnection(option.id)
                    if (option.id === null && !link) void flushQueue()
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="btn btn--neutral btn--block demo-reset"
              onClick={() => {
                if (window.confirm('Load the example trip? This replaces what is here.')) {
                  void loadDemoTrip().then(() => window.location.reload())
                }
              }}
            >
              <Icon name="refresh-cw" size={18} /> Load the example trip
            </button>
          </section>
        </div>
      </div>
    </>
  )
}

interface SettingsRowProps {
  icon: string
  label: string
  value: string
  onClick: () => void
}

function SettingsRow({ icon, label, value, onClick }: SettingsRowProps) {
  return (
    <button type="button" className="detail-row settings-row" onClick={onClick}>
      <Icon name={icon} size={19} className="detail-icon" />
      <span className="grow">
        <span className="detail-label">{label}</span>
        <span className="detail-value">{value}</span>
      </span>
      <Icon name="chevron-right" size={18} />
    </button>
  )
}
