/* One source of "now" for the whole app.

   The trip phase is derived from the trip dates, so the during-trip screens
   (08, 09, 13, 14) are only reachable once the trip has started. Trip settings
   exposes a demo control that moves this clock, which is the only reason it is
   indirected at all — nothing else should read Date.now() directly. */

import { useSyncExternalStore } from 'react'

const KEY = 'rt.demo-now'

let offsetMs = readStoredOffset()
const listeners = new Set<() => void>()

function readStoredOffset(): number {
  const raw = globalThis.localStorage?.getItem(KEY)
  const parsed = raw === null || raw === undefined ? NaN : Number(raw)
  return Number.isFinite(parsed) ? parsed : 0
}

function emit() {
  for (const fn of listeners) fn()
}

export function now(): Date {
  return new Date(Date.now() + offsetMs)
}

/** Jump the clock so a given moment reads as "now". Pass null to go back to real time. */
export function setSimulatedNow(target: Date | null): void {
  offsetMs = target === null ? 0 : target.getTime() - Date.now()
  if (offsetMs === 0) globalThis.localStorage?.removeItem(KEY)
  else globalThis.localStorage?.setItem(KEY, String(offsetMs))
  emit()
}

export function isSimulated(): boolean {
  return offsetMs !== 0
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** Re-renders when the demo clock moves, and once a minute so countdowns tick. */
export function useNow(): Date {
  const stamp = useSyncExternalStore(
    (fn) => {
      const unsubscribe = subscribe(fn)
      const timer = setInterval(fn, 30_000)
      return () => {
        unsubscribe()
        clearInterval(timer)
      }
    },
    () => Math.floor((Date.now() + offsetMs) / 30_000),
    () => 0,
  )
  void stamp
  return now()
}
