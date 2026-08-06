/* Screen 12 · Reminder settings.
   Each row says when it fires and where it lands — "opens Pack", not
   "notifications on". */

import { Icon } from '@/components/Icon'
import { ScreenHeader } from '@/components/ScreenHeader'
import { Toggle } from '@/components/Toggle'
import { useReminders } from '@/data/hooks'
import { setReminderEnabled } from '@/data/mutations'

export function RemindersScreen() {
  const reminders = useReminders()

  return (
    <>
      <ScreenHeader compact title="Trip settings" to="/settings" />

      <div className="screen screen--nav">
        <div className="stack">
          <div>
            <h1 className="display screen-display">Reminders</h1>
            <p className="meta">Each one opens straight to the right screen.</p>
          </div>

          <div className="card card--flush divided">
            {reminders.map((reminder) => (
              <div key={reminder.id} className="reminder-row">
                <span className={`badge tint-${reminder.tint}`}>
                  <Icon name={reminder.icon} size={19} />
                </span>
                <span className="grow">
                  <span className="reminder-title">{reminder.title}</span>
                  <span className="reminder-meta">
                    {reminder.schedule} · {reminder.target}
                  </span>
                </span>
                <Toggle
                  on={reminder.enabled}
                  label={reminder.title}
                  onChange={(on) => void setReminderEnabled(reminder.id, on)}
                />
              </div>
            ))}
          </div>

          <div className="notif-preview">
            <p className="kicker">Packing reminder · now</p>
            <p className="notif-body">
              12 things still to pack for Boston. Tap to open Pack.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
