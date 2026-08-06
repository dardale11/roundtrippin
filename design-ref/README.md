# Handoff: RoundTrippin' — mobile trip planner

## The product, in plain terms

**What it is.** A shared, phone-first trip organiser for a small travelling party — in the reference trip, two adults and a toddler. It replaces the scattered mess of notes apps, screenshots of confirmations, calendar invites and "did you pack the...?" texts with one place that holds two things: the **lists** of everything that has to happen, and the **timeline** of what is actually booked.

**Who it's for.** People who plan a trip together over weeks and then live inside it for weeks. Both partners are equal editors; work is assigned but visible to everyone. Children are travellers on the trip without accounts of their own.

**The problem it solves.** Trip information is scattered and arrives in the wrong shape: an Airbnb address in email, a flight in a calendar invite, "buy nappies" in someone's head, a museum booking in a browser tab. During the trip the questions are simple and urgent — where are we sleeping tonight, what's next, how do we get there, what do we still need — and every existing tool takes too many taps to answer them.

**How it works.**
- **Before the trip** the app is a preparation surface: a countdown, a short list of things that need attention this week, and full-width category lists (Pack, Before we go, Documents, Buy, Activities to book, Meds & toiletries) that both people tick off.
- **During the trip** the same app flips to a Today view that answers the four urgent questions above in one screen, with one-tap Maps, booking and ticket links.
- **Adding anything takes three actions**: tap Add, type a title and pick a category, Save. Everything else (date, place, note, link) is optional and hidden behind "More details".
- **It works with no signal.** Everything is stored on the phone first; addresses, door codes, notes and the timeline stay readable offline, items can be added and completed offline, and sync state is reported as a small calm pill rather than a blocking error.
- **It stays out of the way of the apps it complements.** Maps, Calendar, Gmail and Airbnb are destinations reached by one tap from a row — the app never tries to replace them.

**Design principles.** One vertical flow per screen, never a dashboard. Two tabs only. Everything important within thumb reach: bottom sheets, sticky bottom actions, full-width buttons, ≥44px targets. No hover, no tables, no deep navigation. Calm, warm and legible enough to read in one glance in sunlight while holding a toddler.

**Explicitly out of scope for this pass:** desktop and tablet layouts, post-trip/after state, expense splitting, and any account/auth screens beyond the invite.

## Overview
RoundTrippin' is a mobile-first trip utility for a couple travelling with a toddler (Maya, Tom & Nori) on a multi-leg trip: Boston → Northampton → Cape Cod → Japan. It has two jobs: keep shared **lists** (pack / buy / prep / documents / bookings) and keep a shared **timeline** (flights, stays, events). It must be operable one-handed, in seconds, while walking, and while offline.

The design is a **focused mobile utility**, not a dashboard: one vertical content flow per screen, a two-tab bottom navigation (Lists, Timeline) with a raised Add button, and bottom sheets instead of dialogs.

## About the Design Files
The files in `design/` are **design references created in HTML** — prototypes showing intended look, layout and behavior. They are **not production code to copy**. The task is to recreate these designs in the target codebase's existing environment (React Native, Expo, SwiftUI, Flutter, React web, etc.) using its established patterns, component library and navigation stack. If no environment exists yet, pick the framework most appropriate for a phone-first app with offline storage and implement the designs there.

`design/RoundTrippin.dc.html` opens in a browser (it needs `design/support.js` next to it). It is a **design canvas**: all 16 phone frames are laid out side by side on one page, each captioned. It is not an app shell — do not port its runtime.

## Fidelity
**High-fidelity.** Final colors, typography, spacing, radii, shadows, copy and iconography are all decided and should be matched closely. Interaction *behavior* is specified in this README but is not wired up in the prototype — the frames are static states.

## Design Tokens

All values come from the "Organic" design system in `design-system/` (`styles.css` is the source of truth; `README-organic-system.md` is its written guidance). Port the tokens into the codebase's own token layer rather than shipping the CSS file.

### Color
| Token | Hex | Use in this app |
| --- | --- | --- |
| `bg` | `#f5ead8` | Canvas / desk behind frames |
| `app-bg` | `#f9f4ed` | Phone screen background |
| `surface` | `#fffdf8` | Cards, rows, sheets, bottom nav |
| `surface-2` | `#ebddc5` | Segmented control track, header icon buttons, calm status pill |
| `surface-3` | `#f2ebdf` | Inactive chips, dividers-in-card, secondary buttons |
| `text` | `#201e1d` | Primary text |
| `text-muted` | `#645c50` | Secondary text |
| `text-soft` | `#82796a` | Meta text |
| `text-faint` | `#a19786` | Disabled / completed text, inactive tab |
| `line` | `#eee7db` | Card borders |
| `line-2` | `#dcd3c4` | Input borders, grabbers |
| `line-3` | `#c0b6a5` | Unchecked checkbox ring |
| `accent` (terracotta) | `#c67139` | Primary buttons, FAB, selected state |
| `accent-400` | `#f6a06b` | Sunset gradient start |
| `accent-600` | `#b2622d` / `#a95c2a` | Pressed primary / gradient end |
| `accent-700` | `#8c491a` | Accent **text** and active icons (body-size accent text must use this, not `#c67139`) |
| `accent-100 / 200 / 300` | `#fff2eb` / `#ffe1d0` / `#ffc6a5` | Warning surface, accent chips, warning border |
| `accent-2` (sage) | `#7a8a5e` | Completed / confirm actions, toggles ON |
| `accent-2-100 / 700` | `#f0fae1` / `#56633f` | Sage chip fill / sage text |
| `sea` | `#dceee9` fill, `#35615c` text | "Water" secondary actions — Maps, directions, ferry, wifi |
| Overlay | `rgba(32,30,29,.42)` | Behind bottom sheets |

Two accent voices only: terracotta (sunset, primary/urgent) and sage/sea-glass (done, calm, place). Never introduce a third hue.

### Typography
- Display: **Caprasimo** 400 (`--font-heading`). Used for the trip name, screen titles, big numbers, sheet titles. Sizes in use: 42 / 36 / 29 / 28 / 25 / 24 / 23 / 22px.
- UI/body: **Figtree** 400–900 (`--font-body`). Sizes: 17 / 16.5 / 16 / 15.5 / 15 / 14.5 / 13.5 / 13 / 12.5 / 12 / 11px. Weights: 900 titles, 800 labels/buttons, 700 emphasis, 600 secondary copy.
- Mono (`ui-monospace, Menlo`) at 11–11.5px, uppercase, `letter-spacing: .08em`, for eyebrow labels ("NEXT UP · IN 2H 40M", section kickers, placeholder captions).
- Long copy uses `text-wrap: pretty`.

### Spacing, radius, elevation
- Spacing scale (from the system, density 1.10×): 4.4 / 8.8 / 13.2 / 17.6 / 26.4 / 35.2px. In practice: screen gutter **20px**, card padding **16px**, gap between cards **12px**, gap between rows **8–10px**.
- Radii: pills `999px` (all buttons, inputs, chips, avatars), cards `22–28px`, sheets `32px 32px 0 0`, phone frame `46px`, keyboard keys `7px`. **No sharp corners anywhere.**
- Shadows: `sm 0 1px 2px rgba(46,43,37,.14)`, `md 0 3px 10px rgba(46,43,37,.16)` (primary buttons, sunset cards), `lg 0 12px 32px rgba(46,43,37,.22)` (frames, sheets — sheets use it inverted: `0 -12px 32px`). FAB: `0 6px 18px rgba(140,73,26,.4)`.
- Sunset gradient (used once per screen, max): `linear-gradient(105deg,#f6a06b,#c67139 62%,#a95c2a)` with text `#fff6ec`.

### Icons
Lucide, `stroke-width: 2.75` (3–3.5 for check marks and the FAB plus). Sizes: 15–17px inline, 19–22px in buttons/rows, 28px in the FAB. Names used: `list`, `clock`, `plus`, `settings-2`, `chevron-left/right/down`, `ellipsis`, `x`, `check`, `pencil`, `trash-2`, `copy`, `share-2`, `link`, `external-link`, `mail`, `map-pin`, `navigation`, `locate-fixed`, `calendar`, `calendar-plus`, `backpack`, `shopping-basket`, `clipboard-check`, `file-text`, `ticket`, `pill`, `utensils`, `plane`, `plane-takeoff`, `ship`, `radar`, `bed-double`, `key-round`, `wifi`, `wifi-off`, `phone`, `download`, `cloud-off`, `refresh-cw`, `refresh-cw-off`, `alert-circle`, `bell`, `sun`, `arrow-up`, `delete`.

## Global structure

Canvas: **390 × 844** (iPhone 14/15 logical size). iOS chrome is drawn in the prototype for realism — status bar (52px, time left, signal + battery right) and home indicator (134 × 5px, `#201e1d` at 22% opacity). In the real app these come from the OS; respect safe areas top and bottom.

Vertical order on the main screens:
1. Status bar (safe area)
2. Compact trip header — trip name (Caprasimo 23px), meta line (dates · travellers, or "Day 9 of 22 · Tue 1 Sep" during the trip), and a single 44×44 pill icon button on the right that opens **Trip settings**. Settings is never a nav tab.
3. Phase card — countdown before the trip (sunset gradient, big Caprasimo number + "days until Boston" + next flight line); "staying tonight" stay card during the trip.
4. Urgent summary — "3 things need you this week" card with tappable chips.
5. Scrollable content (categories or timeline).
6. Bottom navigation, always visible.

**Bottom navigation**: `#fffdf8`, 1.5px top border `#eee7db`, grid `1fr 92px 1fr`. Two tabs only — Lists (`list` icon) and Timeline (`clock`), 11px/800 labels, active `#8c491a`, inactive `#a19786`. The **Add FAB** is a 62px terracotta circle, centered, `top: -26px`, 4px `#f9f4ed` ring, 28px plus glyph. Nav sits above the home-indicator safe area.

**Touch targets**: every interactive element is ≥44×44 (icon buttons are exactly 44, rows are 46–72px tall, primary buttons 54–58px).

## Screens / Views

The prototype canvas contains 14 numbered screens plus 2 alternates. Captions in the file match these names.

### 01 · New trip — empty state
Purpose: create a trip in under a minute.
Layout: Caprasimo 36px "Where to?" + 15px subtitle; a 150px striped cover-photo placeholder (`repeating-linear-gradient(115deg,#f0e2ca 0 9px,#e6d5b9 9px 18px)`, radius 28, with a mono caption pill "trip cover photo"); then Trip name (52px pill input, placeholder "Summer '26"), Dates (two 52px pill buttons side by side with `calendar` icons), and a 56px dashed-border "Add first destination" ghost button (`1.5px dashed #c0b6a5`, `#8c491a` text).
Sticky bottom: full-width 56px terracotta **Create trip**, plus a 44px ghost row "Or import bookings from Gmail". Bottom fade `linear-gradient(#f9f4ed00,#f9f4ed 34%)`.
No bottom nav on this screen — it is pre-trip.

### 02 · Before trip — Lists (home)
Purpose: what still needs doing before we fly.
Header → sunset countdown card (`daysUntil` = 17) → urgent card with three chips (accent chip = document expiry, sea chip = booking, neutral chip = purchase) → **category sections as full-width rows**, 10px apart:
Row anatomy (56px min, `#fffdf8`, 1.5px `#eee7db`, radius 22, padding `0 12px 0 14px`): 38px circular tinted icon badge · name (15.5px/800) + count line (12.5px `#82796a`, e.g. "12 left of 24", "4 left · 2 due this week") · 44px `plus` (`#8c491a`) · 44px `chevron-down` (`#a19786`).
Categories and badge tints: Pack (sea `#dceee9`/`#35615c`, `backpack`), Before we go (accent `#ffe1d0`/`#8c491a`, `clipboard-check`), Documents (neutral `#eee7db`/`#474238`, `file-text`), Buy (sage `#f0fae1`/`#56633f`, `shopping-basket`), Activities to book (sea, `ticket`), Meds & toiletries (neutral, `pill`, `opacity: .7` + "All done" when complete).
Never place category columns side by side.

### 03 · Packing category expanded
Header: 44px back button, "Pack" (Caprasimo 22px) + "12 left of 24", 44px overflow button.
Below: segmented control on `#ebddc5` track, 4px padding, options **Everyone / Maya / Tom / Nori**; selected option is `#fffdf8` with `shadow-sm`, 38px tall, 13.5px/800.
Items are grouped by sub-list with mono uppercase group headers ("Carry-on", "Cape Cod & beach"). Each group is one `#fffdf8` card (radius 24, `padding: 4px 16px`) whose rows are separated by `1.5px #f2ebdf`.
Row: 27px circular checkbox (unchecked `2.5px #c0b6a5` ring; checked filled sage with white `check`) · title 15.5px/700 (completed: 600, `#a19786`, line-through) · optional meta line (assignee, "Also on Buy" in `#8c491a`) · 28px initial avatar (M neutral, T accent, N sea).
One row shows the **swipe-to-complete** affordance: a sage panel sliding in from the right edge with `check` + "Done".
Footer hint: "Swipe a row to complete · long-press to reorder". Sticky bottom: 54px terracotta **Add to Pack**.

### 04 · Timeline
Header: "Timeline" + "22 Aug – 12 Sep · 18 events", 44px `calendar-plus` button (opens calendar import).
One vertical chronological list grouped by day. **Sticky day header**: `#f9f4ed`, `padding: 6px 20px 10px`, bordered top and bottom `1.5px #eee7db`, "Sat 22 Aug" (15px/900) + "Day 1 · London → Boston" (12.5px `#82796a`).
Event row: fixed 52px time gutter (13.5px/800 `#474238`) + card (`#fffdf8`, 1.5px `#eee7db`, radius 22, padding `13px 15px`): type icon + title (15.5px/800), then location/detail line (13px `#645c50`), then 0–2 **source action chips** (38px pills): `Flight status` (accent), `Confirmation` (neutral), `Open in Maps` (sea), `Airbnb` (neutral). No timeline rails, no colored spines — the day grouping does the work.

### 05 · Quick Add bottom sheet
The most important interaction. Opens from the FAB over a dimmed screen (`rgba(32,30,29,.42)`).
Sheet: `#fffdf8`, radius `32px 32px 0 0`, `0 -12px 32px` shadow, 44×5 grabber, then:
- Header row: "Add item" (18px/900) + 44px "Cancel".
- **Title field, autofocused** — 54px pill, `#f9f4ed` fill, **2px `#c67139` focus border**, 16.5px text with a visible caret bar.
- "Category" label + suggested chips (44px pills with icons): selected = sage fill `#f0fae1` + `2px #7a8a5e` border + `#56633f` text; unselected = `#f2ebdf`. Chips shown: Buy, Pack, Before we go, Book.
- "For" row: assignment pills — Tom (selected, accent fill + 2px accent border), Maya, Both.
- **More details** disclosure (44px, `chevron-down`, `#8c491a`) — reveals date, location, note, source link (screen 06). Nothing beyond title/category/assignee is shown initially.
- **Save**: 56px full-width terracotta, sitting directly above the keyboard.
- An iOS keyboard is drawn below (`#ded6c8` tray, 40px `#fffdf8` keys, radius 7) purely to prove Save stays reachable.
Three-action target: tap Add → type title + tap a category → Save.

### 06 · More-details item form
Full-height sheet (`top: 34px`) over the dim. Sticky top bar: Cancel · "Item details" (16.5px/900) · Save (disabled `#a19786` until valid).
Fields, single column, labels **above** inputs (12.5px/800 `#474238`), 52px pill inputs on `#f9f4ed` with `1.5px #dcd3c4`:
Title (filled) · Category chips · Due date + Time side by side (date focused with 2px accent border) · **inline validation** directly under the pair: `alert-circle` + "Pick a date before you fly on 22 Aug" in `#8c491a` · Location (with a 44px sea "use current location" `locate-fixed` button inside the field) · Note (84px textarea, radius 22) · Source link with `link` icon.
Sticky bottom bar: "Draft kept if you leave" (12.5px `#82796a`) + 54px terracotta **Save item**. Keyboard-safe: the save bar is pinned, never scrolled away. Unsaved changes survive dismissal.
Keyboards per field: default for title, numeric/date pickers for date & time, `url` for source link, `default` multiline for note.

### 07 · Item detail bottom sheet
Purpose: read and act on an item without entering an edit form.
Sheet content: kicker "Activities to book · Cape Cod" (12.5px/800 sea + `ticket`), title in Caprasimo 25px ("Whale watch, Provincetown"), 44px close `x`; meta chips (accent date chip "Wed 2 Sep · 14:30", neutral assignee chip "Tom"); Note block (`#f9f4ed`, radius 22, 15px/600 copy); then **direct link actions as 52px rows** — sea "MacMillan Pier · Open in Maps", neutral "dolphinfleet.com booking"; then the action row: sage **Mark booked** (54px, flex 1.6) + 54px circular Edit (`pencil`) + 54px circular Delete (`trash-2`, `#8c491a`).

### 08 · During trip — Today (home during trip)
Answers, in order: where are we staying / what's next / where do we go / what do we still need.
Header meta adds a calm status: 7px sage dot + `syncStatus` ("Synced").
1. **Sunset stay card**: eyebrow "STAYING TONIGHT" (`bed-double`), name in Caprasimo 24px, "18 Bayberry Ln, Wellfleet MA · until Fri", then two 46px buttons — cream **Maps** and translucent **Airbnb** (`rgba(255,248,241,.22)`).
2. **Next up card**: mono eyebrow "NEXT UP · IN 2H 40M", time 15px/900 accent + title 17px/800 + "MacMillan Pier · 42 min drive · arrive 14:00", then 46px **Directions** (sea) and **Tickets** (neutral).
3. **Still to buy · 3** card: header + 44px "See all", then 48px check rows.
All links are reachable without opening an editing form.

### 09 · Current stay details
Back row ("Stay 3 of 5") → 132px striped **map thumbnail** placeholder (sage-tinted stripes, mono caption "map thumbnail · Wellfleet") → Caprasimo 28px name + "Fri 28 Aug – Fri 4 Sep · 7 nights · Airbnb" → 56px terracotta **"18 Bayberry Ln · Open in Maps"** → detail card with four 56px rows (Door code `4 9 2 7` with `key-round`; Wi-Fi `seaglass · dunes2026`; Host — Dana with a "Call" action; Booking & receipt with chevron) → sage Notes block (`#f0fae1`, `#3d472b` text) → footer "Saved for offline · last updated Sun" with `download`.

### 10 · Calendar event import
Bottom sheet over Timeline. Caprasimo 23px "Import from Calendar" + "4 events found in tom@gmail.com between 22 Aug and 12 Sep".
Selectable rows (60px, radius 22): selected = `#f9f4ed` + `2px #c67139` border + filled terracotta 26px square-ish checkbox (radius 8) with white check; unselected = `1.5px #dcd3c4` + empty `2.5px #c0b6a5` box. Rows carry a secondary line ("Thu 20 Aug · 09:15", "has location", "Weekdays · 09:30 · work calendar", "flight detected"). Recurring work meetings default to **off**.
Then a toggle row "Keep in sync with Calendar" (46×28 sage track, 22px white knob) and a 56px terracotta **Import 3 events** (count reflects selection).

### 11 · Partner invitation
Back row "Trip settings" → Caprasimo 29px "Travel together" + explanation → people card with 64px rows: Maya (accent avatar, "You · owner"), Tom (sea avatar, "Invite sent · 2 days ago" in `#8c491a`, 44px "Resend"), Nori (sage avatar, "Traveller · no account") → "Invite link" label + 56px `#ebddc5` pill containing the mono link `rndtrp.in/boston-japan-8f2` (ellipsized) and a 44px cream **Copy** pill → helper "Anyone with the link can view and edit. Expires in 7 days." → sticky bottom: 56px terracotta **Share invite** (`share-2`) + 48px ghost "Invite by email instead".

### 12 · Reminder settings
Back row → Caprasimo 29px "Reminders" + "Each one opens straight to the right screen." → card of four 72px toggle rows (38px tinted icon badge · title 15px/800 · schedule + deep-link target 12.5px `#82796a` · 46×28 toggle):
- Packing reminder — "2 days before · opens Pack" — ON
- Today summary — "08:00 daily · opens today in Timeline" — ON
- Check-in & check-out — "3 hours before · opens the stay" — ON
- Unfinished preparation — "Off · opens Before we go" — OFF (track `#dcd3c4`)
Below, a dashed-border preview of the notification itself ("Packing reminder · now / 12 things still to pack for Boston. Tap to open Pack.").

### 13 · Offline state
Same Today screen, still fully usable. Status bar shows a weak connection; header status becomes a neutral `#ebddc5` pill with `wifi-off` + "Offline". A calm `#ebddc5` banner (radius 22, `cloud-off`): "No signal in Wellfleet. Everything here is saved on your phone — 2 changes will sync later."
Stay card keeps address + door code and offers "Open in Maps · saved map". Next-up card notes "tickets saved offline". The buy list still checks off locally: completed row shows sage check + line-through + a small `clock` "pending sync" glyph; card header shows "Saved locally". Nothing is blocked or greyed out.

### 14 · Sync error state
Header status pill becomes accent `#ffe1d0`/`#8c491a` with `alert-circle` + "Could not sync".
Warning card (`#fff2eb`, `1.5px #ffc6a5`, radius 24): `refresh-cw-off` + "Couldn't reach the trip" (14.5px/900 `#8c491a`) + "Your 4 changes are safe on this phone. Tom won't see them until this clears." (`#643312`), then 46px terracotta **Try again** (`refresh-cw`) + accent-tinted **Details**.
"WAITING TO SYNC · 4" card lists the queued mutations with `clock` icons ("Ice for the cooler — completed", "Bug spray — added", "Whale watch — time changed to 14:30"). Content below stays fully interactive.

### Alternates (canvas section 1b) — pick one before building
- **Take A · one thing at a time**: the whole upper screen is the next event — mono "LEAVE IN 1H 48M", Caprasimo 42px "Whale watch at 14:30", 58px "Drive there" primary + "Show tickets" secondary, then three 60px chevron rows (stay / 3 things to buy / rest of today). Most decisive, least scannable.
- **Take B · today inside the timeline**: today's real timeline with a 56px time gutter and dots; the next event is the sunset card inline, and a "Stop at Wellfleet Market" node carries the shopping chips. Best continuity with screen 04.
- Screen 08 is the middle option (stacked stay / next / buy cards) and is the recommended default.

## Interactions & Behavior
- **Navigation**: two roots (Lists, Timeline) with a persistent tab bar; Add is a modal presentation, not a tab. Trip settings pushes from the header button. Max depth: root → category → item sheet.
- **Add flow**: FAB → Quick Add sheet at ~55% height, title autofocused, keyboard up immediately. Category chips single-select. "More details" expands the sheet to near-full height (screen 06) without losing typed content. Save dismisses the sheet and inserts the row with a brief highlight; a toast offers Undo.
- **Complete an item**: tap the checkbox or swipe the row right past ~40% to reveal/commit the sage "Done" panel. Completion is optimistic and local-first; completed rows drop to `#a19786` with line-through and sort to the bottom of their group. Long-press begins reorder (drag is an addition, never the only way — an overflow menu also offers Move up/down).
- **Category expand/collapse**: `chevron-down` rotates 180°, section animates open ~200ms `ease-out`. Collapse state persists per trip.
- **Sheets**: dragged down or backdrop-tapped to dismiss; if a form has edits, confirm before discarding, otherwise keep a draft.
- **External links**: Maps opens the platform maps app with the stored coordinates (fall back to an address query); Airbnb/booking chips open the stored URL; Confirmation opens the Gmail thread; Flight status opens the carrier deep link. All are reachable from list rows and detail sheets — never only from edit forms.
- **Deep links from notifications**: packing reminder → Lists with Pack expanded; today summary → Timeline scrolled to today; stay reminder → screen 09; unfinished prep → Before we go expanded.
- **Validation**: inline, under the offending field, on blur and on save attempt; Save is disabled (45% opacity) until title and category are set.
- **Motion**: sheets 280ms `cubic-bezier(.32,.72,0,1)`; taps scale to .97; no hover-dependent affordances anywhere.
- **Responsive** (secondary): above ~900px, center the same app in a constrained column (~430px) or show Lists and Timeline as two columns of the *same* components. No desktop-only features, no dashboard. Desktop frames were not designed in this pass.

## State Management
- `trip`: id, name, dates, destinations, travellers, phase (`before` | `during` | `after` — derived from dates), `daysUntil`.
- `items[]`: id, title, categoryId, assigneeId, done, dueAt, location {label, lat, lng}, note, sourceUrl, sortIndex, `pendingSync`.
- `categories[]`: id, name, icon, tint, collapsed, remainingCount (derived).
- `events[]`: id, startsAt, endsAt, title, type (flight | stay | activity | meal), location, sourceUrl, externalId (for calendar dedupe).
- `stays[]`: id, name, address, coords, checkIn, checkOut, doorCode, wifi, hostPhone, bookingUrl, notes.
- `members[]`: id, name, initial, role, inviteStatus.
- `reminders`: four flags + schedules.
- `sync`: `{ status: 'synced' | 'saving' | 'offline' | 'error', queue: Mutation[] }` — drives the header status pill and screens 13/14.
- **Local-first**: all reads come from the local store (SQLite/Realm/IndexedDB); mutations are written locally and queued; the network layer drains the queue with retry/backoff. The UI is never blocked on the network. Stays, timeline and notes must be readable with no connection.

## Assets
No bitmap assets. Two striped SVG-style placeholders stand in for real imagery and should be replaced:
- Trip cover photo (screen 01) — `repeating-linear-gradient(115deg,#f0e2ca 0 9px,#e6d5b9 9px 18px)`.
- Map thumbnail (screen 09) — same pattern in `#e6ecdf`/`#dae3d0`; replace with a real static map tile for the stay's coordinates.
Icons: Lucide (MIT). Fonts: Caprasimo and Figtree (Google Fonts, OFL).

## Files
```
design/RoundTrippin.dc.html        all 16 phone frames on one canvas (open in a browser)
design/support.js                  runtime the HTML needs to render; not part of the design
design-system/styles.css           token + component source of truth (colors, ramps, type, space, radius, shadow)
design-system/README-organic-system.md   written guidance for the Organic system
screenshots/                       2× PNG of every frame (780×1688), named to match the sections above
```

Screenshots: `01-new-trip-empty`, `02-before-trip-lists`, `03-pack-expanded`, `04-timeline`, `05-quick-add-sheet`, `06-more-details-form`, `07-item-detail-sheet`, `08-during-trip-today`, `09-current-stay-details`, `10-calendar-import`, `11-partner-invitation`, `12-reminder-settings`, `13-offline`, `14-sync-error`, `alt-A-one-thing-at-a-time`, `alt-B-today-in-timeline`.
Screen captions in the HTML (`01 · …` through `14 · …`, plus `Take A` / `Take B`) match the section names above; each frame also carries a `data-screen-label` attribute.
