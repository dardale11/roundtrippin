/* Two roots — Lists and Timeline — with a persistent tab bar. Category, stay
   and settings screens push on top. Max depth: root → category → item sheet. */

import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { BottomNav } from '@/components/BottomNav'
import { Toast } from '@/components/Toast'
import { SheetHost } from '@/SheetHost'
import { ListsScreen } from '@/screens/ListsScreen'
import { TimelineScreen } from '@/screens/TimelineScreen'
import { CategoryScreen } from '@/screens/CategoryScreen'
import { StayScreen } from '@/screens/StayScreen'
import { SettingsScreen } from '@/screens/SettingsScreen'
import { InviteScreen } from '@/screens/InviteScreen'
import { RemindersScreen } from '@/screens/RemindersScreen'
import { NewTripScreen } from '@/screens/NewTripScreen'
import { WelcomeScreen } from '@/screens/WelcomeScreen'
import { EditTripScreen } from '@/screens/EditTripScreen'
import { StaysScreen } from '@/screens/StaysScreen'
import { StayFormScreen } from '@/screens/StayFormScreen'
import { ListsSettingsScreen } from '@/screens/ListsSettingsScreen'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/data/db'

/** The tab bar belongs to the two roots. Pushed screens carry their own
    sticky action instead, and the new-trip screen is pre-trip entirely. */
const ROOTS = ['/lists', '/timeline']

/** Reachable with no trip on the device; everything else needs one. */
const TRIPLESS = ['/welcome', '/new']

function Layout() {
  const { pathname } = useLocation()
  const showNav = ROOTS.includes(pathname)
  const tripCount = useLiveQuery(() => db.trips.count(), [])

  // undefined means Dexie has not answered yet — render nothing rather than
  // flashing the welcome screen at someone who already has a trip.
  if (tripCount === undefined) return null
  if (tripCount === 0 && !TRIPLESS.includes(pathname)) {
    return <Navigate to="/welcome" replace />
  }
  if (tripCount > 0 && pathname === '/welcome') return <Navigate to="/lists" replace />

  return (
    <div className="desk">
      <div className="phone">
        <Outlet />
        <Toast />
        {showNav && <BottomNav />}
        <SheetHost />
      </div>
    </div>
  )
}

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/lists" replace />} />
        <Route path="welcome" element={<WelcomeScreen />} />
        <Route path="lists" element={<ListsScreen />} />
        <Route path="timeline" element={<TimelineScreen />} />
        <Route path="category/:categoryId" element={<CategoryScreen />} />
        <Route path="stay/:stayId" element={<StayScreen />} />
        <Route path="settings" element={<SettingsScreen />} />
        <Route path="settings/trip" element={<EditTripScreen />} />
        <Route path="settings/lists" element={<ListsSettingsScreen />} />
        <Route path="stays" element={<StaysScreen />} />
        <Route path="stays/:stayId" element={<StayFormScreen />} />
        <Route path="settings/invite" element={<InviteScreen />} />
        <Route path="settings/reminders" element={<RemindersScreen />} />
        <Route path="new" element={<NewTripScreen />} />
        <Route path="*" element={<Navigate to="/lists" replace />} />
      </Route>
    </Routes>
  )
}
