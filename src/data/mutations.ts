/* Writes. Each one lands in the local store immediately and, when the network
   is not there, is queued and the row marked pendingSync. The UI is never
   blocked on a request — see README.md § State Management. */

import { db, newId } from './db'
import type { Category, Item, Member, Stay, Tint, Trip, TripEvent } from './types'
import { useUI } from '@/store/ui'
import { now } from '@/lib/clock'
import { schedulePush, syncEnabled } from './sync'

/** Records the change for a later sync, or clears it through when we are online. */
async function record(label: string, itemId?: string): Promise<void> {
  // With sharing on, the sync engine owns the queue: the change is marked
  // pending here and cleared once the server has accepted the snapshot.
  if (syncEnabled()) {
    await db.queue.put({ id: newId(), label, queuedAt: now().toISOString() })
    if (itemId) await db.items.update(itemId, { pendingSync: true })
    schedulePush()
    return
  }

  const { connection, demoConnection } = useUI.getState()
  if ((demoConnection ?? connection) === 'online') {
    if (itemId) await db.items.update(itemId, { pendingSync: false })
    return
  }
  await db.queue.put({ id: newId(), label, queuedAt: now().toISOString() })
  if (itemId) await db.items.update(itemId, { pendingSync: true })
}

export async function toggleItem(item: Item): Promise<void> {
  const done = !item.done
  await db.items.update(item.id, { done })
  await record(`${item.title} — ${done ? 'completed' : 'reopened'}`, item.id)
}

export interface NewItem {
  title: string
  categoryId: string
  assigneeId?: string
  group?: string
  dueAt?: string
  location?: Item['location']
  note?: string
  sourceUrl?: string
}

export async function addItem(draft: NewItem): Promise<string> {
  const id = newId()
  const last = await db.items.orderBy('sortIndex').last()
  await db.items.put({
    ...draft,
    id,
    done: false,
    sortIndex: (last?.sortIndex ?? 0) + 1,
  })
  await record(`${draft.title} — added`, id)
  return id
}

export async function updateItem(id: string, patch: Partial<Item>): Promise<void> {
  const before = await db.items.get(id)
  await db.items.update(id, patch)
  const what =
    patch.dueAt !== undefined && before?.dueAt !== patch.dueAt ? 'time changed' : 'edited'
  await record(`${before?.title ?? 'Item'} — ${what}`, id)
}

export async function deleteItem(id: string): Promise<void> {
  const item = await db.items.get(id)
  await db.items.delete(id)
  if (item) await record(`${item.title} — deleted`)
}

/** Undo for the toast after a save. */
export async function removeItemSilently(id: string): Promise<void> {
  await db.items.delete(id)
}

export async function moveItem(item: Item, direction: -1 | 1): Promise<void> {
  const siblings = (await db.items.where('categoryId').equals(item.categoryId).toArray())
    .filter((i) => i.group === item.group && i.done === item.done)
    .sort((a, b) => a.sortIndex - b.sortIndex)

  const index = siblings.findIndex((i) => i.id === item.id)
  const swap = siblings[index + direction]
  if (!swap) return

  await db.items.update(item.id, { sortIndex: swap.sortIndex })
  await db.items.update(swap.id, { sortIndex: item.sortIndex })
}

/** Calendar import — externalId keeps a second import from duplicating rows. */
export async function importEvents(events: TripEvent[]): Promise<number> {
  const existing = new Set(
    (await db.events.toArray()).map((e) => e.externalId).filter(Boolean) as string[],
  )
  const fresh = events.filter((e) => !e.externalId || !existing.has(e.externalId))
  await db.events.bulkPut(fresh)
  if (fresh.length > 0) await record(`${fresh.length} calendar events — imported`)
  return fresh.length
}

export async function setReminderEnabled(id: string, enabled: boolean): Promise<void> {
  await db.reminders.update(id, { enabled })
}

/** Drains the queue once the connection comes back. */
export async function flushQueue(): Promise<void> {
  await db.queue.clear()
  const pending = await db.items.filter((i) => Boolean(i.pendingSync)).toArray()
  await db.items.bulkPut(pending.map((i) => ({ ...i, pendingSync: false })))
}

/* ── Trip, travellers, lists, events and stays ────────────────────────── */

export async function updateTrip(id: string, patch: Partial<Trip>): Promise<void> {
  await db.trips.update(id, patch)
  await record('Trip details — edited')
}

export async function addMember(name: string): Promise<void> {
  const members = await db.members.toArray()
  const tints: Tint[] = ['accent', 'sea', 'sage', 'neutral']
  await db.members.put({
    id: newId(),
    name: name.trim(),
    initial: name.trim()[0]!.toUpperCase(),
    tint: tints[members.length % tints.length]!,
    role: 'editor',
    inviteStatus: 'none',
    sortIndex: members.length,
  })
  await record(`${name.trim()} — added to the trip`)
}

export async function updateMember(id: string, patch: Partial<Member>): Promise<void> {
  if (patch.name) patch.initial = patch.name.trim()[0]?.toUpperCase()
  await db.members.update(id, patch)
  await record('Traveller — edited')
}

/** Removing a traveller leaves their items in place, just unassigned. */
export async function removeMember(id: string): Promise<void> {
  const assigned = await db.items.filter((i) => i.assigneeId === id).toArray()
  await db.items.bulkPut(assigned.map((i) => ({ ...i, assigneeId: undefined })))
  await db.members.delete(id)
  await record('Traveller — removed')
}

export async function updateCategory(id: string, patch: Partial<Category>): Promise<void> {
  await db.categories.update(id, patch)
  await record('List — renamed')
}

export async function addCategory(name: string, icon = 'list'): Promise<void> {
  const last = await db.categories.orderBy('sortIndex').last()
  await db.categories.put({
    id: newId(),
    name: name.trim(),
    icon,
    tint: 'neutral',
    sortIndex: (last?.sortIndex ?? -1) + 1,
    groups: [],
  })
  await record(`${name.trim()} — list added`)
}

/** Deletes a list and everything on it. */
export async function deleteCategory(id: string): Promise<void> {
  const category = await db.categories.get(id)
  await db.items.where('categoryId').equals(id).delete()
  await db.categories.delete(id)
  await record(`${category?.name ?? 'List'} — deleted`)
}

export async function saveEvent(event: Omit<TripEvent, 'id'> & { id?: string }): Promise<string> {
  const id = event.id ?? newId()
  await db.events.put({ ...event, id })
  await record(`${event.title} — ${event.id ? 'edited' : 'added to the timeline'}`)
  return id
}

export async function deleteEvent(id: string): Promise<void> {
  const event = await db.events.get(id)
  await db.events.delete(id)
  await record(`${event?.title ?? 'Event'} — removed from the timeline`)
}

export async function saveStay(stay: Omit<Stay, 'id' | 'sortIndex'> & { id?: string; sortIndex?: number }): Promise<string> {
  const id = stay.id ?? newId()
  const last = await db.stays.orderBy('sortIndex').last()
  await db.stays.put({
    ...stay,
    id,
    sortIndex: stay.sortIndex ?? (last?.sortIndex ?? -1) + 1,
  })
  await record(`${stay.name} — ${stay.id ? 'edited' : 'added'}`)
  return id
}

export async function deleteStay(id: string): Promise<void> {
  const stay = await db.stays.get(id)
  await db.stays.delete(id)
  await record(`${stay?.name ?? 'Stay'} — removed`)
}
