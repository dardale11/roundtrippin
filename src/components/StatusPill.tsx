/* The calm sync indicator in the header meta line. It reports state; it never
   blocks. Synced is a bare dot + word, the other three are tinted pills. */

import { Icon } from './Icon'
import { useSyncStatus } from '@/data/hooks'

export function StatusPill() {
  const status = useSyncStatus()

  if (status === 'synced') {
    return (
      <span className="status status--calm">
        <span className="status-dot" />
        Synced
      </span>
    )
  }

  if (status === 'saving') {
    return (
      <span className="status status--neutral">
        <Icon name="refresh-cw" size={13} />
        Saving
      </span>
    )
  }

  if (status === 'offline') {
    return (
      <span className="status status--neutral">
        <Icon name="wifi-off" size={13} />
        Offline
      </span>
    )
  }

  return (
    <span className="status status--warn">
      <Icon name="alert-circle" size={13} />
      Could not sync
    </span>
  )
}
