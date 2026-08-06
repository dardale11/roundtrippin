/* Writes. Each one lands in the local store immediately and, when the network
   is not there, is queued and the row marked pendingSync. The UI is never
   blocked on a request — see README.md § State Management. */

import { db, newId } from './db'
import type { Item, TripEvent } from './types'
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
