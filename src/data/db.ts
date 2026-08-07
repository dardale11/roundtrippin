/* Local-first store. Every read in the app comes from here; every mutation is
   written here first and queued for the network. Nothing in the UI ever waits
   on a request — see README.md § State Management. */

import Dexie, { type Table } from 'dexie'
import type {
  Category,
  Tint,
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

/** True once there is a trip on this device — real or demo. */
export async function hasTrip(): Promise<boolean> {
  return (await db.trips.count()) > 0
}

/** Loads the fictional reference trip. Only ever on request now. */
export async function loadDemoTrip(): Promise<void> {
  await clearAll()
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

/** Empties the device. Nothing is re-created behind your back afterwards. */
export async function clearAll(): Promise<void> {
  await db.transaction(
    'rw',
    [db.trips, db.members, db.categories, db.items, db.events, db.stays, db.reminders, db.queue],
    async () => {
      await Promise.all([
        db.trips.clear(),
        db.members.clear(),
        db.categories.clear(),
        db.items.clear(),
        db.events.clear(),
        db.stays.clear(),
        db.reminders.clear(),
        db.queue.clear(),
      ])
    },
  )
}

export interface NewTrip {
  name: string
  startsOn: string
  endsOn: string
  destination?: string
  /** Everyone travelling, you first. */
  travellers: string[]
}

/** The empty lists every trip starts with. Rename or ignore as you like. */
const STARTER_CATEGORIES: Omit<Category, 'id'>[] = [
  { name: 'Pack', icon: 'backpack', tint: 'sea', sortIndex: 0, countStyle: 'of-total', groups: [] },
  { name: 'Before we go', icon: 'clipboard-check', tint: 'accent', sortIndex: 1, groups: [] },
  { name: 'Documents', icon: 'file-text', tint: 'neutral', sortIndex: 2, groups: [] },
  { name: 'Buy', icon: 'shopping-basket', tint: 'sage', sortIndex: 3, groups: [] },
  { name: 'Activities to book', icon: 'ticket', tint: 'sea', sortIndex: 4, groups: [] },
  { name: 'Meds & toiletries', icon: 'pill', tint: 'neutral', sortIndex: 5, groups: [] },
]

const AVATAR_TINTS: Tint[] = ['accent', 'sea', 'sage', 'neutral']

/** Creates a real, empty trip and makes it the one on this device. */
export async function createTrip(draft: NewTrip): Promise<string> {
  await clearAll()

  const id = newId()
  const names = draft.travellers.map((n) => n.trim()).filter(Boolean)
  if (names.length === 0) names.push('Me')

  await db.transaction(
    'rw',
    [db.trips, db.members, db.categories, db.reminders],
    async () => {
      await db.trips.put({
        id,
        name: draft.name.trim(),
        startsOn: draft.startsOn,
        endsOn: draft.endsOn || draft.startsOn,
        destinations: draft.destination?.trim() ? [draft.destination.trim()] : [],
      })

      await db.members.bulkPut(
        names.map((name, i) => ({
          id: newId(),
          name,
          initial: name[0]!.toUpperCase(),
          tint: AVATAR_TINTS[i % AVATAR_TINTS.length]!,
          role: i === 0 ? ('owner' as const) : ('editor' as const),
          inviteStatus: i === 0 ? ('accepted' as const) : ('none' as const),
          sortIndex: i,
        })),
      )

      await db.categories.bulkPut(
        STARTER_CATEGORIES.map((category) => ({ ...category, id: newId() })),
      )

      // Reminder preferences are per-device settings, not trip content.
      await db.reminders.bulkPut(seed.reminders)
    },
  )

  return id
}

export const newId = (): string =>
  globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(36).slice(2)}`
