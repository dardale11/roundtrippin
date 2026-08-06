/* Local-first store. Every read in the app comes from here; every mutation is
   written here first and queued for the network. Nothing in the UI ever waits
   on a request — see README.md § State Management. */

import Dexie, { type Table } from 'dexie'
import type {
  Category,
  Item,
  Member,
  Mutation,
  ReminderSetting,
  Stay,
  Trip,
  TripEvent,
} from './types'
import * as seed from './seed'

class TripDB extends Dexie {
  trips!: Table<Trip, string>
  members!: Table<Member, string>
  categories!: Table<Category, string>
  items!: Table<Item, string>
  events!: Table<TripEvent, string>
  stays!: Table<Stay, string>
  reminders!: Table<ReminderSetting, string>
  queue!: Table<Mutation, string>

  constructor() {
    super('roundtrippin')
    this.version(1).stores({
      trips: 'id',
      members: 'id, sortIndex',
      categories: 'id, sortIndex',
      items: 'id, categoryId, done, sortIndex, dueAt, urgent',
      events: 'id, startsAt, externalId',
      stays: 'id, sortIndex, checkIn',
      reminders: 'id, sortIndex',
      queue: 'id, queuedAt',
    })

    // v2 indexes members and reminders by display order; rows predate the field.
    this.version(2)
      .stores({ members: 'id, sortIndex', reminders: 'id, sortIndex' })
      .upgrade(async (tx) => {
        await tx.table<Member, string>('members').bulkPut(seed.members)
        const reminders = tx.table<ReminderSetting, string>('reminders')
        const existing = await reminders.toArray()
        // Keep whatever the traveller has switched on; only add the ordering.
        await reminders.bulkPut(
          seed.reminders.map((r) => ({
            ...r,
            enabled: existing.find((e) => e.id === r.id)?.enabled ?? r.enabled,
          })),
        )
      })
  }
}

export const db = new TripDB()

/** Populates the reference trip the first time the app is opened. */
export async function ensureSeeded(): Promise<void> {
  const existing = await db.trips.get(seed.TRIP_ID)
  if (existing) return

  await db.transaction(
    'rw',
    [db.trips, db.members, db.categories, db.items, db.events, db.stays, db.reminders],
    async () => {
      await db.trips.put(seed.trip)
      await db.members.bulkPut(seed.members)
      await db.categories.bulkPut(seed.categories)
      await db.items.bulkPut(seed.items)
      await db.events.bulkPut(seed.events)
      await db.stays.bulkPut(seed.stays)
      await db.reminders.bulkPut(seed.reminders)
    },
  )
}

/** Wipes local data and re-seeds — the "Reset demo trip" affordance. */
export async function resetToSeed(): Promise<void> {
  await db.delete()
  await db.open()
  await ensureSeeded()
}

export const newId = (): string =>
  globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(36).slice(2)}`
