/* Screens 13 and 14. Neither one blocks or greys anything out — they explain
   what is happening and leave the content below fully interactive. */

import { Icon } from './Icon'
import { useQueue } from '@/data/hooks'
import { flushQueue } from '@/data/mutations'
import { useCurrentStay } from '@/data/hooks'
import { effectiveConnection, useUI } from '@/store/ui'
import { plural } from '@/lib/format'
import { townOf } from '@/lib/links'

export function SyncBanners() {
  const connection = useUI(effectiveConnection)
  const setConnection = useUI((s) => s.setConnection)
  const queue = useQueue()
  const stay = useCurrentStay()

  if (connection === 'offline') {
    return (
      <div className="banner">
        <Icon name="cloud-off" size={19} />
        <p>
          No signal{stay ? ` in ${townOf(stay.address) ?? stay.region}` : ''}.
          Everything here is saved on your phone —{' '}
          {queue.length === 0
            ? 'nothing is waiting to sync.'
            : `${plural(queue.length, 'change')} will sync later.`}
        </p>
      </div>
    )
  }

  if (connection === 'error') {
    return (
      <div className="stack">
        <div className="warn-card">
          <div className="row">
            <Icon name="refresh-cw-off" size={19} />
            <h2 className="warn-title">Couldn't reach the trip</h2>
          </div>
          <p className="warn-body">
            Your {plural(queue.length, 'change')} {queue.length === 1 ? 'is' : 'are'} safe on
            this phone. Tom won't see {queue.length === 1 ? 'it' : 'them'} until this clears.
          </p>
          <div className="row">
            <button
              type="button"
              className="btn btn--primary grow"
              onClick={() => {
                setConnection('online')
                void flushQueue()
              }}
            >
              <Icon name="refresh-cw" size={18} /> Try again
            </button>
            <button type="button" className="btn warn-secondary">
              Details
            </button>
          </div>
        </div>

        {queue.length > 0 && (
          <section className="card">
            <p className="kicker">Waiting to sync · {queue.length}</p>
            <ul className="queue-list">
              {queue.map((mutation) => (
                <li key={mutation.id}>
                  <Icon name="clock" size={15} />
                  <span className="truncate">{mutation.label}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    )
  }

  return null
}
