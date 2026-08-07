/* Derived reads. Everything a screen needs is computed here from the local
   store, so no component does its own date maths or counting. */

import { useSyncExternalStore } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './db'
import { dayLabels } from './seed'
import type { Category, Item, Member, Phase, Stay, SyncStatus, TripEvent } from './types'
import { useNow } from '@/lib/clock'
import { daysBetween, parse, dayKey } from '@/lib/format'
import { effectiveConnection, useUI } from '@/store/ui'
import { getLink, subscribeLink, type TripLink } from './sync'

export function useTrip() {
  // One trip per device, whatever its id — created, joined or the demo.
  return useLiveQuery(() => db.trips.toCollection().first(), [])
}

export interface PhaseInfo {
  phase: Phase
  /** Whole days until the trip starts — the big number on the countdown card. */
  daysUntil: number
  /** 1-based day of the trip, only meaningful while phase is 'during'. */
  dayOfTrip: number
  totalDays: number
  starts: Date
  ends: Date
}

export function usePhase(): PhaseInfo | undefined {
  const trip = useTrip()
  const now = useNow()
  if (!trip) return undefined

  const starts = parse(trip.startsOn)
  const ends = parse(trip.endsOn)
  const daysUntil = daysBetween(now, starts)
  const totalDays = daysBetween(starts, ends) + 1
  const phase: Phase = daysUntil > 0 ? 'before' : daysBetween(now, ends) < 0 ? 'after' : 'during'

  return {
    phase,
    daysUntil,
    dayOfTrip: daysBetween(starts, now) + 1,
    totalDays,
    starts,
    ends,
  }
}

export function useMembers(): Member[] {
  return useLiveQuery(() => db.members.orderBy('sortIndex').toArray(), [], [])
}

export function useMember(id?: string): Member | undefined {
  const members = useMembers()
  return id ? members.find((m) => m.id === id) : undefined
}

export interface CategoryCounts {
  left: number
  total: number
  /** Open items due within the next 7 days — "· 2 due this week". */
  dueSoon: number
}

export type CategoryWithCounts = Category & { counts: CategoryCounts }

export function useCategories(): CategoryWithCounts[] {
  const now = useNow()
  const rows = useLiveQuery(
    async () => {
      const [categories, items] = await Promise.all([
        db.categories.orderBy('sortIndex').toArray(),
        db.items.toArray(),
      ])
      return { categories, items }
    },
    [],
    { categories: [] as Category[], items: [] as Item[] },
  )

  const weekOut = now.getTime() + 7 * 86_400_000
  return rows.categories.map((category) => {
    const mine = rows.items.filter((i) => i.categoryId === category.id)
    const open = mine.filter((i) => !i.done)
    return {
      ...category,
      counts: {
        left: open.length,
        total: mine.length,
        dueSoon: open.filter((i) => i.dueAt && parse(i.dueAt).getTime() <= weekOut).length,
      },
    }
  })
}

/** Finds a category by its icon — ids are per-trip, icons are meaningful. */
export function useCategoryByIcon(icon: string): CategoryWithCounts | undefined {
  return useCategories().find((c) => c.icon === icon)
}

export function useCategory(id?: string): Category | undefined {
  return useLiveQuery(() => (id ? db.categories.get(id) : undefined), [id])
}

/** Open items in a category, completed ones sorted to the bottom of their group. */
export function useItems(categoryId?: string): Item[] {
  return useLiveQuery(
    async () => {
      if (!categoryId) return []
      const rows = await db.items.where('categoryId').equals(categoryId).toArray()
      return rows.sort(
        (a, b) => Number(a.done) - Number(b.done) || a.sortIndex - b.sortIndex,
      )
    },
    [categoryId],
    [],
  )
}

export function useItem(id?: string): Item | undefined {
  return useLiveQuery(() => (id ? db.items.get(id) : undefined), [id])
}

/** The three chips on the "things need you this week" card. */
export function useUrgentItems(): Item[] {
  return useLiveQuery(
    async () => {
      const rows = await db.items.filter((i) => Boolean(i.urgent) && !i.done).toArray()
      // Most pressing voice first: an expiry, then a booking, then a purchase.
      const rank = { expiry: 0, booking: 1, purchase: 2 }
      return rows.sort(
        (a, b) =>
          rank[a.urgent!] - rank[b.urgent!] || (a.dueAt ?? '~').localeCompare(b.dueAt ?? '~'),
      )
    },
    [],
    [],
  )
}

export function useEvents(): TripEvent[] {
  return useLiveQuery(() => db.events.orderBy('startsAt').toArray(), [], [])
}

export interface EventDay {
  key: string
  date: Date
  /** "Day 1 · London → Boston" */
  caption: string
  events: TripEvent[]
}

export function useEventDays(): EventDay[] {
  const events = useEvents()
  const phase = usePhase()
  if (!phase) return []

  const byDay = new Map<string, TripEvent[]>()
  for (const event of events) {
    const key = dayKey(parse(event.startsAt))
    const bucket = byDay.get(key)
    if (bucket) bucket.push(event)
    else byDay.set(key, [event])
  }

  return [...byDay.entries()].map(([key, dayEvents]) => {
    const date = parse(key)
    const dayNumber = daysBetween(phase.starts, date) + 1
    const place = dayLabels[key]
    return {
      key,
      date,
      caption: place ? `Day ${dayNumber} · ${place}` : `Day ${dayNumber}`,
      events: dayEvents,
    }
  })
}

export function useStays(): Stay[] {
  return useLiveQuery(() => db.stays.orderBy('sortIndex').toArray(), [], [])
}

export function useStay(id?: string): Stay | undefined {
  return useLiveQuery(() => (id ? db.stays.get(id) : undefined), [id])
}

/** Where we are sleeping tonight — drives the header title and screen 08. */
export function useCurrentStay(): Stay | undefined {
  const stays = useStays()
  const now = useNow()
  return stays.find((s) => parse(s.checkIn) <= now && now < parse(s.checkOut))
}

export function useNextEvent(): TripEvent | undefined {
  const events = useEvents()
  const now = useNow()
  return events.find((e) => parse(e.startsAt) > now)
}

export function useReminders() {
  return useLiveQuery(() => db.reminders.orderBy('sortIndex').toArray(), [], [])
}

/** Mutations written locally that the network has not accepted yet. */
export function useQueue() {
  return useLiveQuery(() => db.queue.orderBy('queuedAt').toArray(), [], [])
}

/** The sharing link for this trip, or null when the trip is device-only. */
export function useTripLink(): TripLink | null {
  return useSyncExternalStore(subscribeLink, getLink, () => null)
}

export function useSyncStatus(): SyncStatus {
  const connection = useUI(effectiveConnection)
  const queue = useQueue()
  if (connection === 'offline') return 'offline'
  if (connection === 'error') return 'error'
  return queue.length > 0 ? 'saving' : 'synced'
}
