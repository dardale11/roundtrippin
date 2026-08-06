/* The reference trip from design-ref/README.md: Maya, Tom & Nori,
   Boston → Northampton → Cape Cod → Japan, 22 Aug – 12 Sep 2026.
   The counts screen 02 renders ("12 left of 24", "6 left", "All done") are
   derived from these rows at read time — never stored. */

import type {
  Category,
  Item,
  Member,
  ReminderSetting,
  Stay,
  Trip,
  TripEvent,
} from './types'

export const TRIP_ID = 'trip-boston-japan'

export const trip: Trip = {
  id: TRIP_ID,
  name: 'Boston → Japan',
  startsOn: '2026-08-22',
  endsOn: '2026-09-12',
  destinations: ['Boston', 'Northampton', 'Cape Cod', 'Japan'],
}

/** Caption under each day header on the Timeline ("Day 1 · London → Boston"). */
export const dayLabels: Record<string, string> = {
  '2026-08-22': 'London → Boston',
  '2026-08-23': 'Boston',
  '2026-08-25': 'Boston → Northampton',
  '2026-08-28': 'Northampton → Cape Cod',
  '2026-08-30': 'Cape Cod',
  '2026-09-02': 'Cape Cod',
  '2026-09-04': 'Cape Cod → Boston',
  '2026-09-05': 'Boston → Tokyo',
  '2026-09-07': 'Tokyo',
  '2026-09-09': 'Tokyo → Kyoto',
  '2026-09-12': 'Kyoto → London',
}

export const members: Member[] = [
  {
    id: 'maya',
    name: 'Maya',
    initial: 'M',
    tint: 'neutral',
    role: 'owner',
    inviteStatus: 'accepted',
    sortIndex: 0,
  },
  {
    id: 'tom',
    name: 'Tom',
    initial: 'T',
    tint: 'accent',
    role: 'editor',
    inviteStatus: 'sent',
    invitedAt: '2026-08-03',
    sortIndex: 1,
  },
  {
    id: 'nori',
    name: 'Nori',
    initial: 'N',
    tint: 'sea',
    role: 'traveller',
    inviteStatus: 'none',
    sortIndex: 2,
  },
]

export const categories: Category[] = [
  {
    id: 'pack',
    name: 'Pack',
    icon: 'backpack',
    tint: 'sea',
    sortIndex: 0,
    countStyle: 'of-total',
    groups: ['Carry-on', 'Cape Cod & beach', 'Japan', 'Everyday'],
  },
  {
    id: 'before',
    name: 'Before we go',
    icon: 'clipboard-check',
    tint: 'accent',
    sortIndex: 1,
    groups: [],
  },
  {
    id: 'documents',
    name: 'Documents',
    icon: 'file-text',
    tint: 'neutral',
    sortIndex: 2,
    hint: 'ESTA, passports',
    groups: [],
  },
  { id: 'buy', name: 'Buy', icon: 'shopping-basket', tint: 'sage', sortIndex: 3, groups: [] },
  {
    id: 'book',
    name: 'Activities to book',
    icon: 'ticket',
    tint: 'sea',
    sortIndex: 4,
    groups: [],
  },
  {
    id: 'meds',
    name: 'Meds & toiletries',
    icon: 'pill',
    tint: 'neutral',
    sortIndex: 5,
    groups: [],
  },
]

/* Written as tuples so 24 packing items stay readable; expanded below. */
type ItemSeed = [
  id: string,
  title: string,
  categoryId: string,
  done: boolean,
  extra?: Partial<Item>,
]

const itemSeeds: ItemSeed[] = [
  // ── Pack · Carry-on ────────────────────────────────────────────────────
  ['p1', 'Toddler snacks × lots', 'pack', false, { group: 'Carry-on', assigneeId: 'nori' }],
  [
    'p2',
    'Passports & ESTA printouts',
    'pack',
    false,
    { group: 'Carry-on', assigneeId: 'tom', note: 'In the blue folder' },
  ],
  [
    'p3',
    'Noise-cancelling headphones',
    'pack',
    true,
    { group: 'Carry-on', assigneeId: 'maya' },
  ],
  ['p4', 'iPad + charger', 'pack', true, { group: 'Carry-on', assigneeId: 'maya' }],
  [
    'p5',
    'Change of clothes for Nori',
    'pack',
    true,
    { group: 'Carry-on', assigneeId: 'nori' },
  ],
  ['p6', 'Empty water bottles', 'pack', true, { group: 'Carry-on', assigneeId: 'tom' }],
  ['p7', 'Buggy gate-check bag', 'pack', false, { group: 'Carry-on', assigneeId: 'tom' }],

  // ── Pack · Cape Cod & beach ────────────────────────────────────────────
  [
    'p8',
    'Sunscreen SPF 50 (kids)',
    'pack',
    false,
    { group: 'Cape Cod & beach', assigneeId: 'maya', alsoOn: 'Buy' },
  ],
  ['p9', 'Beach tent / UV shade', 'pack', false, { group: 'Cape Cod & beach' }],
  [
    'p10',
    'Toddler swim nappies',
    'pack',
    false,
    { group: 'Cape Cod & beach', assigneeId: 'nori' },
  ],
  ['p11', 'Beach towels', 'pack', true, { group: 'Cape Cod & beach' }],
  ['p12', 'Cooler bag', 'pack', true, { group: 'Cape Cod & beach', assigneeId: 'tom' }],
  [
    'p13',
    'Sandcastle bucket & spade',
    'pack',
    true,
    { group: 'Cape Cod & beach', assigneeId: 'nori' },
  ],

  // ── Pack · Japan ───────────────────────────────────────────────────────
  ['p14', 'JR pass vouchers', 'pack', false, { group: 'Japan', assigneeId: 'tom' }],
  ['p15', 'Pocket wifi confirmation', 'pack', true, { group: 'Japan', assigneeId: 'tom' }],
  ['p16', 'Universal plug adaptors', 'pack', true, { group: 'Japan', assigneeId: 'maya' }],
  ['p17', 'Slip-on shoes', 'pack', false, { group: 'Japan', assigneeId: 'maya' }],
  ['p18', 'Baby carrier', 'pack', false, { group: 'Japan', assigneeId: 'nori' }],
  ['p19', 'Yen — cash for the first day', 'pack', false, { group: 'Japan', assigneeId: 'tom' }],

  // ── Pack · Everyday ────────────────────────────────────────────────────
  ['p20', 'First-aid kit', 'pack', true, { group: 'Everyday', assigneeId: 'maya' }],
  ['p21', 'Nappies for the flight', 'pack', true, { group: 'Everyday', assigneeId: 'nori' }],
  ['p22', 'Wipes × 4', 'pack', true, { group: 'Everyday', assigneeId: 'nori' }],
  ['p23', 'Laundry pods', 'pack', false, { group: 'Everyday', assigneeId: 'maya' }],
  ["p24", "Nori's blanket", 'pack', false, { group: 'Everyday', assigneeId: 'nori' }],

  // ── Before we go · 4 left, 2 of them due this week ─────────────────────
  [
    'b1',
    'Sort out travel insurance',
    'before',
    false,
    { assigneeId: 'maya', dueAt: '2026-08-09T18:00' },
  ],
  [
    'b2',
    "Tell the bank we're travelling",
    'before',
    false,
    { assigneeId: 'tom', dueAt: '2026-08-10T18:00' },
  ],
  ['b3', 'Stop the post', 'before', false, { assigneeId: 'maya', dueAt: '2026-08-19T09:00' }],
  ['b4', 'Charge everything the night before', 'before', false, { assigneeId: 'tom' }],
  ['b5', 'Book airport parking', 'before', true, { assigneeId: 'tom' }],
  ["b6", "Confirm Nori's seat with BA", 'before', true, { assigneeId: 'maya' }],

  // ── Documents · 2 left ─────────────────────────────────────────────────
  [
    'd1',
    "Renew Nori's passport",
    'documents',
    false,
    {
      assigneeId: 'maya',
      dueAt: '2026-08-08T09:00',
      urgent: 'expiry',
      urgentLabel: "Nori's passport · expires soon",
      note: 'Expires 4 Oct — Japan wants 6 months. Fast-track appointment is £142.',
    },
  ],
  ['d2', 'ESTA approvals for all three', 'documents', false, { assigneeId: 'tom' }],
  ['d3', 'Photocopy passports to the cloud', 'documents', true, { assigneeId: 'maya' }],
  ['d4', 'Save insurance PDF offline', 'documents', true, { assigneeId: 'maya' }],

  // ── Buy · 6 left. The first three are screen 08's "Still to buy · 3". ──
  ['y1', 'Nappies (size 5)', 'buy', false, { assigneeId: 'maya' }],
  ['y2', 'Ice for the cooler', 'buy', false, {}],
  ['y3', 'Bug spray', 'buy', false, {}],
  [
    'y4',
    'Car seat for Cape Cod',
    'buy',
    false,
    {
      assigneeId: 'tom',
      urgent: 'purchase',
      urgentLabel: 'Car seat for Cape Cod',
      note: 'Hire from the rental desk is $14/day — buying secondhand is cheaper for 3 weeks.',
    },
  ],
  ['y5', 'Sunscreen SPF 50 (kids)', 'buy', false, { assigneeId: 'maya', alsoOn: 'Pack' }],
  ['y6', 'Snacks for the drive', 'buy', false, {}],
  ['y7', 'Travel kettle', 'buy', true, { assigneeId: 'tom' }],

  // ── Activities to book · 3 left ────────────────────────────────────────
  [
    'a1',
    'Book Kyoto ryokan',
    'book',
    false,
    {
      assigneeId: 'maya',
      dueAt: '2026-08-11T12:00',
      urgent: 'booking',
      urgentLabel: 'Book Kyoto ryokan',
      note: 'Two rooms with a futon for Nori. The one by the river was ¥28,000/night.',
      sourceUrl: 'https://www.japanican.com/',
      sourceLabel: 'japanican.com',
    },
  ],
  [
    'a2',
    'Whale watch, Provincetown',
    'book',
    false,
    {
      group: 'Cape Cod',
      assigneeId: 'tom',
      dueAt: '2026-09-02T14:30',
      location: { label: 'MacMillan Pier', lat: 42.0473, lng: -70.1852 },
      note: 'Under-3s go free. Boarding is 30 minutes before — bring the carrier, not the buggy.',
      sourceUrl: 'https://www.dolphinfleet.com/',
      sourceLabel: 'dolphinfleet.com booking',
    },
  ],
  [
    'a3',
    'teamLab tickets, Tokyo',
    'book',
    false,
    { assigneeId: 'tom', dueAt: '2026-09-06T10:00' },
  ],
  ['a4', 'Harbor Islands ferry', 'book', true, { assigneeId: 'tom' }],

  // ── Meds & toiletries · all done ───────────────────────────────────────
  ['m1', "Calpol & Nori's inhaler", 'meds', true, { assigneeId: 'maya' }],
  ['m2', 'Repeat prescriptions collected', 'meds', true, { assigneeId: 'maya' }],
  ['m3', 'Travel-size everything', 'meds', true, { assigneeId: 'tom' }],
]

export const items: Item[] = itemSeeds.map(([id, title, categoryId, done, extra], i) => ({
  id,
  title,
  categoryId,
  done,
  sortIndex: i,
  ...extra,
}))

export const events: TripEvent[] = [
  {
    id: 'e1',
    startsAt: '2026-08-22T10:40',
    title: 'BA213 to Boston',
    type: 'flight',
    detail: 'Heathrow T5 · seats 24A/B/C',
    summary: 'BA213 · 10:40 from LHR · on time',
    actions: [
      { label: 'Flight status', url: 'https://www.britishairways.com/travel/flight-status', kind: 'accent' },
      { label: 'Confirmation', url: 'https://mail.google.com/', kind: 'neutral' },
    ],
  },
  {
    id: 'e2',
    startsAt: '2026-08-22T16:15',
    title: 'Check in — Beacon Hill flat',
    type: 'stay',
    location: '42 Charles St, Boston MA',
    actions: [
      { label: 'Open in Maps', url: 'https://maps.apple.com/?q=42+Charles+St,+Boston+MA', kind: 'sea' },
      { label: 'Airbnb', url: 'https://www.airbnb.com/trips', kind: 'neutral' },
    ],
  },
  {
    id: 'e3',
    startsAt: '2026-08-23T09:30',
    title: 'Harbor Islands ferry',
    type: 'ferry',
    detail: 'Long Wharf · buggy-friendly',
  },
  {
    id: 'e4',
    startsAt: '2026-08-23T13:00',
    title: 'Lunch with Sam & Ada',
    type: 'meal',
    detail: 'Neptune Oyster · no reservation',
  },
  {
    id: 'e5',
    startsAt: '2026-08-25T11:00',
    title: 'Drive to Northampton',
    type: 'transit',
    detail: '2h 10m · pick the car up at Logan',
    actions: [
      { label: 'Open in Maps', url: 'https://maps.apple.com/?q=Northampton+MA', kind: 'sea' },
    ],
  },
  {
    id: 'e6',
    startsAt: '2026-08-25T15:30',
    title: "Check in — Grandma's",
    type: 'stay',
    location: '9 Elm St, Northampton MA',
  },
  {
    id: 'e7',
    startsAt: '2026-08-26T10:00',
    title: 'Look Park with the cousins',
    type: 'activity',
    detail: 'Splash pad — bring the swim nappies',
  },
  {
    id: 'e8',
    startsAt: '2026-08-28T10:30',
    title: 'Drive to Wellfleet',
    type: 'transit',
    detail: '3h 05m · stop at the Sagamore bridge',
  },
  {
    id: 'e9',
    startsAt: '2026-08-28T16:00',
    title: 'Check in — Sea Glass Cottage',
    type: 'stay',
    location: '18 Bayberry Ln, Wellfleet MA',
    actions: [
      { label: 'Open in Maps', url: 'https://maps.apple.com/?q=18+Bayberry+Ln,+Wellfleet+MA', kind: 'sea' },
      { label: 'Airbnb', url: 'https://www.airbnb.com/trips', kind: 'neutral' },
    ],
  },
  {
    id: 'e10',
    startsAt: '2026-08-30T09:00',
    title: 'Wellfleet farmers market',
    type: 'activity',
    detail: 'Sundays only · cash',
  },
  {
    id: 'e11',
    startsAt: '2026-09-02T14:30',
    title: 'Whale watch, Provincetown',
    type: 'activity',
    detail: 'MacMillan Pier · 42 min drive · arrive 14:00',
    location: 'MacMillan Pier, Provincetown MA',
    actions: [
      { label: 'Directions', url: 'https://maps.apple.com/?q=MacMillan+Pier,+Provincetown+MA', kind: 'sea' },
      { label: 'Tickets', url: 'https://www.dolphinfleet.com/', kind: 'neutral' },
    ],
  },
  {
    id: 'e12',
    startsAt: '2026-09-04T10:00',
    title: 'Check out — Sea Glass Cottage',
    type: 'stay',
    detail: 'Strip the beds, bins to the kerb',
  },
  {
    id: 'e13',
    startsAt: '2026-09-05T13:20',
    title: 'JL7 to Tokyo Haneda',
    type: 'flight',
    detail: 'Boston Logan E · 13h 45m',
    actions: [
      { label: 'Flight status', url: 'https://www.jal.co.jp/en/', kind: 'accent' },
      { label: 'Confirmation', url: 'https://mail.google.com/', kind: 'neutral' },
    ],
  },
  {
    id: 'e14',
    startsAt: '2026-09-06T18:40',
    title: 'Check in — Shibuya apartment',
    type: 'stay',
    location: '2-19 Higashi, Shibuya City, Tokyo',
    actions: [
      { label: 'Open in Maps', url: 'https://maps.apple.com/?q=Higashi,+Shibuya,+Tokyo', kind: 'sea' },
    ],
  },
  {
    id: 'e15',
    startsAt: '2026-09-07T10:00',
    title: 'teamLab Planets',
    type: 'activity',
    detail: 'Toyosu · timed entry, buggy storage on site',
  },
  {
    id: 'e16',
    startsAt: '2026-09-09T09:12',
    title: 'Shinkansen to Kyoto',
    type: 'transit',
    detail: 'Tokyo → Kyoto · car 7, seats 11A/B/C',
    actions: [{ label: 'Confirmation', url: 'https://mail.google.com/', kind: 'neutral' }],
  },
  {
    id: 'e17',
    startsAt: '2026-09-10T08:30',
    title: 'Fushimi Inari before the crowds',
    type: 'activity',
    detail: 'Carrier, not the buggy — it is all steps',
  },
  {
    id: 'e18',
    startsAt: '2026-09-12T11:55',
    title: 'JL43 to London',
    type: 'flight',
    detail: 'Kansai T1 · seats 32D/E/F',
    actions: [
      { label: 'Flight status', url: 'https://www.jal.co.jp/en/', kind: 'accent' },
      { label: 'Confirmation', url: 'https://mail.google.com/', kind: 'neutral' },
    ],
  },
]

export const stays: Stay[] = [
  {
    id: 's1',
    name: 'Beacon Hill flat',
    region: 'Boston',
    address: '42 Charles St, Boston MA',
    coords: { lat: 42.3583, lng: -71.0707 },
    checkIn: '2026-08-22T16:15',
    checkOut: '2026-08-25T10:00',
    doorCode: '1 1 0 4',
    wifi: { network: 'charles-st', password: 'beacon2026' },
    host: { name: 'Priya', phone: '+1 617 555 0142' },
    bookingUrl: 'https://www.airbnb.com/trips',
    sortIndex: 0,
  },
  {
    id: 's2',
    name: "Grandma's house",
    region: 'Northampton',
    address: '9 Elm St, Northampton MA',
    coords: { lat: 42.3195, lng: -72.6312 },
    checkIn: '2026-08-25T15:30',
    checkOut: '2026-08-28T10:30',
    notes: 'The travel cot is already in the back bedroom.',
    sortIndex: 1,
  },
  {
    id: 's3',
    name: 'Sea Glass Cottage',
    region: 'Cape Cod',
    address: '18 Bayberry Ln, Wellfleet MA',
    coords: { lat: 41.9376, lng: -70.0322 },
    checkIn: '2026-08-28T16:00',
    checkOut: '2026-09-04T10:00',
    doorCode: '4 9 2 7',
    wifi: { network: 'seaglass', password: 'dunes2026' },
    host: { name: 'Dana', phone: '+1 508 555 0119' },
    bookingUrl: 'https://www.airbnb.com/trips',
    notes:
      'Outdoor shower is round the back. Beach passes are in the kitchen drawer — one per car, take them to Newcomb Hollow.',
    lastSavedOffline: '2026-08-30T19:04',
    sortIndex: 2,
  },
  {
    id: 's4',
    name: 'Shibuya apartment',
    region: 'Tokyo',
    address: '2-19 Higashi, Shibuya City, Tokyo',
    coords: { lat: 35.6544, lng: 139.7106 },
    checkIn: '2026-09-06T18:40',
    checkOut: '2026-09-09T08:00',
    doorCode: '5 5 0 2',
    wifi: { network: 'shibuya-2f', password: 'sakura2026' },
    bookingUrl: 'https://www.airbnb.com/trips',
    sortIndex: 3,
  },
  {
    id: 's5',
    name: 'Kyoto ryokan',
    region: 'Kyoto',
    address: 'Kiyamachi-dori, Nakagyo Ward, Kyoto',
    checkIn: '2026-09-09T15:00',
    checkOut: '2026-09-12T09:00',
    notes: 'Not booked yet — see "Book Kyoto ryokan" on Activities to book.',
    sortIndex: 4,
  },
]

export const reminders: ReminderSetting[] = [
  {
    id: 'packing',
    title: 'Packing reminder',
    schedule: '2 days before',
    target: 'opens Pack',
    icon: 'backpack',
    tint: 'sea',
    sortIndex: 0,
    enabled: true,
  },
  {
    id: 'today',
    title: 'Today summary',
    schedule: '08:00 daily',
    target: 'opens today in Timeline',
    icon: 'sun',
    tint: 'accent',
    sortIndex: 1,
    enabled: true,
  },
  {
    id: 'stay',
    title: 'Check-in & check-out',
    schedule: '3 hours before',
    target: 'opens the stay',
    icon: 'bed-double',
    tint: 'sage',
    sortIndex: 2,
    enabled: true,
  },
  {
    id: 'prep',
    title: 'Unfinished preparation',
    schedule: 'Off',
    target: 'opens Before we go',
    icon: 'clipboard-check',
    tint: 'neutral',
    sortIndex: 3,
    enabled: false,
  },
]

export const inviteLink = 'rndtrp.in/boston-japan-8f2'
