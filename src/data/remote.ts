/* The server side of the trip: one row, one JSON blob, two functions.

   Access is a capability URL — the trip id is a long random string and is the
   only credential. The publishable key below grants nothing by itself: the
   table denies the anon role directly, and get_trip/put_trip both demand an id
   you could not guess. That is the same model as the invite link in the
   design, so sharing a trip is sharing its id. */

import { createClient } from '@supabase/supabase-js'
import type { Snapshot } from './snapshot'
import { isSnapshot } from './snapshot'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_KEY as string | undefined

/** The app runs fully offline-only when no project is configured. */
export const remoteConfigured = Boolean(url && key)

const client = remoteConfigured ? createClient(url!, key!) : null

export interface RemoteTrip {
  snapshot: Snapshot
  updatedAt: string
}

/** 26 chars of crypto randomness — comfortably past the id length check. */
export function newTripId(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return [...bytes].map((b) => b.toString(36).padStart(2, '0')).join('').slice(0, 26)
}

export async function fetchTrip(tripId: string): Promise<RemoteTrip | undefined> {
  if (!client) return undefined

  const { data, error } = await client.rpc('get_trip', { trip_id: tripId })
  if (error) throw new Error(error.message)

  const row = Array.isArray(data) ? data[0] : data
  if (!row?.data) return undefined
  if (!isSnapshot(row.data)) throw new Error('That trip is stored in a format this app cannot read')

  return { snapshot: row.data, updatedAt: row.updated_at }
}

/** Last write wins. Returns the server's new timestamp. */
export async function pushTrip(tripId: string, snapshot: Snapshot): Promise<string> {
  if (!client) throw new Error('No trip server is configured')

  const { data, error } = await client.rpc('put_trip', {
    trip_id: tripId,
    payload: snapshot,
  })
  if (error) throw new Error(error.message)
  return data as string
}
