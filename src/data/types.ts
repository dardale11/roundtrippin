/* The shape of a trip, exactly as README.md § State Management describes it. */

export type Phase = 'before' | 'during' | 'after'

export type Tint = 'sea' | 'accent' | 'sage' | 'neutral'

export type SyncStatus = 'synced' | 'saving' | 'offline' | 'error'

export interface Trip {
  id: string
  name: string
  startsOn: string // ISO date, no time — a trip starts on a day, not a moment
  endsOn: string
  destinations: string[]
  coverPhotoUrl?: string
}

export interface Member {
  id: string
  name: string
  initial: string
  tint: Tint
  role: 'owner' | 'editor' | 'traveller'
  inviteStatus: 'accepted' | 'sent' | 'none'
  invitedAt?: string
  /** Display order — "Maya, Tom & Nori", not alphabetical or by id. */
  sortIndex: number
}

export interface Category {
  id: string
  name: string
  icon: string
  tint: Tint
  sortIndex: number
  /** Sub-list headers used inside the category, in display order. */
  groups: string[]
  /** "12 left of 24" instead of the plain "12 left". */
  countStyle?: 'of-total'
  /** Appended to the count line, e.g. Documents' "· ESTA, passports". */
  hint?: string
}

export interface Item {
  id: string
  title: string
  categoryId: string
  group?: string
  assigneeId?: string
  done: boolean
  dueAt?: string
  location?: { label: string; lat?: number; lng?: number }
  note?: string
  sourceUrl?: string
  sourceLabel?: string
  sortIndex: number
  pendingSync?: boolean
  /** Shown as "Also on Buy" — the item is mirrored into another list. */
  alsoOn?: string
  /** Promotes the item into the "things need you this week" card. */
  urgent?: 'expiry' | 'booking' | 'purchase'
  urgentLabel?: string
}

export type EventType = 'flight' | 'stay' | 'activity' | 'meal' | 'ferry' | 'transit'

export interface SourceAction {
  label: string
  url: string
  kind: 'accent' | 'neutral' | 'sea'
}

export interface TripEvent {
  id: string
  startsAt: string
  endsAt?: string
  title: string
  type: EventType
  detail?: string
  /** One-line form used by the countdown card ("BA213 · 10:40 from LHR · on time"). */
  summary?: string
  location?: string
  actions?: SourceAction[]
  externalId?: string
}

export interface Stay {
  id: string
  name: string
  /** Leg of the trip — becomes the header title while we are staying here. */
  region: string
  address: string
  coords?: { lat: number; lng: number }
  checkIn: string
  checkOut: string
  doorCode?: string
  wifi?: { network: string; password: string }
  host?: { name: string; phone: string }
  bookingUrl?: string
  notes?: string
  sortIndex: number
  lastSavedOffline?: string
}

export interface ReminderSetting {
  id: string
  title: string
  schedule: string
  target: string
  icon: string
  tint: Tint
  enabled: boolean
  sortIndex: number
}

/** A local mutation waiting for the network. Drives screens 13 and 14. */
export interface Mutation {
  id: string
  label: string
  queuedAt: string
}
