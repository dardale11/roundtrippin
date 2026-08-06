# RoundTrippin'

A phone-first, offline-first trip organiser for a small travelling party. It
holds two things: the **lists** of everything that has to happen, and the
**timeline** of what is actually booked.

**Live: https://dardale11.github.io/roundtrippin/**

Built from the design handoff in [`design-ref/`](design-ref/README.md) — that
README is the specification, and the screenshots in `design-ref/screenshots/`
are the reference for every screen.

## Running it

```sh
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build
npm run typecheck
```

On a desktop browser the app renders as a 390 × 844 phone on a warm canvas; at
phone widths it fills the viewport and respects the safe areas.

To try it on a real phone, `npm run dev:https` serves over a self-signed cert on
your LAN — a secure context is what the browser needs before it will register
the service worker or offer *Add to Home Screen*. You will have to click through
a certificate warning once.

## Deployment

Pushing to `main` builds and publishes to GitHub Pages via
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Pages serves a
project site from `/roundtrippin/`, so the build sets that base path, the router
picks it up from `import.meta.env.BASE_URL`, and `dist/404.html` is a copy of
`index.html` so deep links boot the app instead of a 404. Building for a host
that serves from the root is `RT_BASE=/ npm run build`.

## The demo trip

The app seeds itself with the reference trip — Maya, Tom & Nori going
Boston → Northampton → Cape Cod → Japan, 22 Aug – 12 Sep 2026 — the first time
it opens. It lives in IndexedDB from then on.

The trip **phase** (`before` / `during` / `after`) is derived from the trip
dates, not stored, so the during-trip screens only appear once the trip has
started. **Trip settings → Demo controls** moves the app clock to 2 September so
you can see them, and switches the pretend connection between Online, Offline
and Can't sync to reach the offline and sync-error states. Nothing else in the
app reads `Date.now()` or the real network.

## How it is put together

```
src/
  data/        types, Dexie schema, the seeded trip, derived reads, writes
  lib/         the app clock, date formatting, external link builders
  store/       ephemeral UI state (which sheet is up, collapse, toasts)
  components/  the shared pieces — rows, sheets, chips, the nav
  screens/     one file per pushed or root screen
  sheets/      quick add, item form, item detail, calendar import
  styles/      tokens.css (the only place a raw hex lives), base.css, app.css
```

**Local-first.** Every read comes from IndexedDB via `dexie-react-hooks`, so the
UI is never waiting on a request. Every write lands locally first
(`data/mutations.ts`); when the connection is not there the change is queued and
the row marked `pendingSync`, which is what drives the "waiting to sync" list and
the pending-sync glyphs. Addresses, door codes, notes and the timeline stay
readable with no signal.

**Derived, not stored.** Category counts ("12 left of 24"), the countdown, the
day-of-trip number, which stay is tonight's and what is next up are all computed
in `data/hooks.ts` from the rows and the clock.

**Two roots.** Lists and Timeline, with a persistent tab bar and a raised Add
button. Add is a modal presentation, never a tab; Trip settings pushes from the
header. Maximum depth is root → category → item sheet.

## Screens

Numbered to match the design canvas.

| | Screen | Route |
| --- | --- | --- |
| 01 | New trip | `/new` |
| 02 | Before trip — Lists | `/lists` (phase `before`) |
| 03 | Category expanded | `/category/:categoryId` |
| 04 | Timeline | `/timeline` |
| 05 | Quick Add | sheet, from the FAB |
| 06 | Item details form | sheet, from More details or Edit |
| 07 | Item detail | sheet, from any row |
| 08 | During trip — Today | `/lists` (phase `during`) |
| 09 | Current stay | `/stay/:stayId` |
| 10 | Calendar import | sheet, from the Timeline header |
| 11 | Partner invitation | `/settings/invite` |
| 12 | Reminder settings | `/settings/reminders` |
| 13 | Offline | any screen, connection `offline` |
| 14 | Sync error | any screen, connection `error` |

Screen 08 is the recommended "take" on the during-trip home; the two alternates
in the canvas were not built.

## What is stubbed

- **Calendar and Gmail import** offer a fixed candidate set rather than reading a
  real account. `externalId` dedupe is wired up for when that lands.
- **Reminders** persist their on/off state; no notifications are scheduled.
- **Sharing an invite** uses the Web Share API, falling back to the clipboard.
  The link is not backed by anything.
- **The map thumbnail and trip cover** are the striped placeholders from the
  design; they want a static map tile and a real photo.
- **Sync** has no server behind it. The queue drains when you switch the demo
  connection back to Online.
