/* The whole trip as one JSON blob — what gets stored remotely and what an
   export writes to disk. Keeping it a single document is deliberate: a trip is
   small, always read and written as a unit, and it means no schema migrations
   on the server when the shape changes. */

import { db } from './db'
import type {
  Category,
  Item,
  Member,
  ReminderSetting,
  Stay,
  Trip,
  TripEvent,
} from './types'

/** Bumped when the shape changes so an old blob can be recognised. */
export const SNAPSHOT_VERSION = 1

export interface Snapshot {
  version: number
  savedAt: string
  trip: Trip
  members: Member[]
  categories: Category[]
  items: Item[]
  events: TripEvent[]
  stays: Stay[]
  reminders: ReminderSetting[]
}

export async function readSnapshot(tripId: string): Promise<Snapshot | undefined> {
  const trip = await db.trips.get(tripId)
  if (!trip) return undefined

  const [members, categories, items, events, stays, reminders] = await Promise.all([
    db.members.toArray(),
    db.categories.toArray(),
    db.items.toArray(),
    db.events.toArray(),
    db.stays.toArray(),
    db.reminders.toArray(),
  ])

  return {
    version: SNAPSHOT_VERSION,
    savedAt: new Date().toISOString(),
    trip,
    members,
    categories,
    // pendingSync describes this device's relationship to the server, not the
    // item. Shipping it would make every other device show a permanent
    // "waiting to sync" glyph on something that is already synced.
    items: items.map(({ pendingSync: _ignored, ...item }) => item),
    events,
    stays,
    reminders,
  }
}

/** Replaces local content wholesale. Callers decide when that is the right move. */
export async function writeSnapshot(snapshot: Snapshot): Promise<void> {
  await db.transaction(
    'rw',
    [db.trips, db.members, db.categories, db.items, db.events, db.stays, db.reminders],
    async () => {
      await Promise.all([
        db.trips.clear(),
        db.members.clear(),
        db.categories.clear(),
        db.items.clear(),
        db.events.clear(),
        db.stays.clear(),
        db.reminders.clear(),
      ])
      await Promise.all([
        db.trips.put(snapshot.trip),
        db.members.bulkPut(snapshot.members),
        db.categories.bulkPut(snapshot.categories),
        // Anything arriving from the server is by definition already synced.
        // Clearing here also heals blobs written before pendingSync was stripped.
        db.items.bulkPut(snapshot.items.map((i) => ({ ...i, pendingSync: false }))),
        db.events.bulkPut(snapshot.events),
        db.stays.bulkPut(snapshot.stays),
        db.reminders.bulkPut(snapshot.reminders),
      ])
    },
  )
}

export function isSnapshot(value: unknown): value is Snapshot {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Partial<Snapshot>
  return (
    typeof candidate.version === 'number' &&
    typeof candidate.trip === 'object' &&
    Array.isArray(candidate.items) &&
    Array.isArray(candidate.categories)
  )
}
