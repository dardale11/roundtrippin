/* Keeps the local trip and the server copy in step.

   The app stays local-first: nothing here is ever on the critical path of a
   read or a write. Mutations land in IndexedDB and return; this pushes a
   snapshot afterwards, retries when the network comes back, and pulls on
   launch and on refocus. Resolution is last-write-wins on the server clock,
   which is the honest trade for a two-person trip — simultaneous edits to the
   same trip from two phones will keep the later one. */

import { fetchTrip, newTripId, pushTrip, remoteConfigured } from './remote'
import { readSnapshot, writeSnapshot } from './snapshot'
import { db } from './db'
import { TRIP_ID } from './seed'
import { useUI } from '@/store/ui'

const LINK_KEY = 'rt.trip-link'

export interface TripLink {
  /** The capability id — this is the secret that grants access. */
  remoteId: string
  /** Server timestamp of the last copy we know about. */
  syncedAt?: string
}

function read(): TripLink | null {
  const raw = localStorage.getItem(LINK_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as TripLink
  } catch {
    return null
  }
}

// Cached so getLink is referentially stable — useSyncExternalStore compares by
// identity and would loop forever on a fresh object each call.
let cached: TripLink | null = read()

export function getLink(): TripLink | null {
  return cached
}

function setLink(link: TripLink | null): void {
  if (link) localStorage.setItem(LINK_KEY, JSON.stringify(link))
  else localStorage.removeItem(LINK_KEY)
  cached = link
  notify()
}

const listeners = new Set<() => void>()
export function subscribeLink(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
function notify() {
  for (const fn of listeners) fn()
}

export const syncEnabled = (): boolean => remoteConfigured && getLink() !== null

/** Turns sharing on for this trip and does the first upload. */
export async function enableSharing(): Promise<string> {
  const existing = getLink()
  const remoteId = existing?.remoteId ?? newTripId()
  setLink({ remoteId })
  await push({ force: true })
  return remoteId
}

export function disableSharing(): void {
  setLink(null)
  useUI.getState().setRealConnection('online')
}

/* ── Push ─────────────────────────────────────────────────────────────── */

let pushTimer: ReturnType<typeof setTimeout> | undefined
let pushing = false
let dirty = false

/** Called after every mutation. Coalesces a burst of edits into one upload. */
export function schedulePush(): void {
  if (!syncEnabled()) return
  dirty = true
  clearTimeout(pushTimer)
  pushTimer = setTimeout(() => void push(), 1200)
}

export async function push(options: { force?: boolean } = {}): Promise<void> {
  const link = getLink()
  if (!remoteConfigured || !link) return
  if (pushing) return
  if (!dirty && !options.force) return

  pushing = true
  const ui = useUI.getState()
  try {
    const snapshot = await readSnapshot(TRIP_ID)
    if (!snapshot) return
    const updatedAt = await pushTrip(link.remoteId, snapshot)
    setLink({ ...link, syncedAt: updatedAt })
    dirty = false
    // The change is on the server, so the local queue has served its purpose.
    await db.queue.clear()
    const pending = await db.items.filter((i) => Boolean(i.pendingSync)).toArray()
    await db.items.bulkPut(pending.map((i) => ({ ...i, pendingSync: false })))
    ui.setRealConnection('online')
  } catch {
    // Left dirty on purpose: the next tick or reconnect retries it.
    ui.setRealConnection(navigator.onLine ? 'error' : 'offline')
  } finally {
    pushing = false
  }
}

/* ── Pull ─────────────────────────────────────────────────────────────── */

/** Adopts the server copy if it is newer than what we last saw. */
export async function pull(): Promise<'updated' | 'current' | 'missing'> {
  const link = getLink()
  if (!remoteConfigured || !link) return 'missing'

  const ui = useUI.getState()
  try {
    const remote = await fetchTrip(link.remoteId)
    if (!remote) return 'missing'

    // A local edit that has not been uploaded yet must not be overwritten.
    if (dirty) return 'current'
    if (link.syncedAt && remote.updatedAt <= link.syncedAt) {
      ui.setRealConnection('online')
      return 'current'
    }

    await writeSnapshot(remote.snapshot)
    setLink({ ...link, syncedAt: remote.updatedAt })
    ui.setRealConnection('online')
    return 'updated'
  } catch {
    ui.setRealConnection(navigator.onLine ? 'error' : 'offline')
    return 'current'
  }
}

/** Joins a trip shared by someone else, replacing whatever is local. */
export async function joinTrip(remoteId: string): Promise<boolean> {
  if (!remoteConfigured) return false
  const remote = await fetchTrip(remoteId)
  if (!remote) return false

  await writeSnapshot(remote.snapshot)
  setLink({ remoteId, syncedAt: remote.updatedAt })
  dirty = false
  return true
}

/* ── Lifecycle ────────────────────────────────────────────────────────── */

let started = false

/** Wired up once at boot. Pulls on launch, on refocus, and when back online. */
export function startSync(): void {
  if (started || !remoteConfigured) return
  started = true

  const refresh = () => {
    if (!syncEnabled()) return
    void pull().then(() => push())
  }

  window.addEventListener('online', () => {
    useUI.getState().setRealConnection('online')
    refresh()
  })
  window.addEventListener('offline', () => useUI.getState().setRealConnection('offline'))
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') refresh()
  })

  if (!navigator.onLine) useUI.getState().setRealConnection('offline')
  refresh()
}
