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

/** The tab bar belongs to the two roots. Pushed screens carry their own
    sticky action instead, and the new-trip screen is pre-trip entirely. */
const ROOTS = ['/lists', '/timeline']

function Layout() {
  const { pathname } = useLocation()
  const showNav = ROOTS.includes(pathname)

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
        <Route path="lists" element={<ListsScreen />} />
        <Route path="timeline" element={<TimelineScreen />} />
        <Route path="category/:categoryId" element={<CategoryScreen />} />
        <Route path="stay/:stayId" element={<StayScreen />} />
        <Route path="settings" element={<SettingsScreen />} />
        <Route path="settings/invite" element={<InviteScreen />} />
        <Route path="settings/reminders" element={<RemindersScreen />} />
        <Route path="new" element={<NewTripScreen />} />
        <Route path="*" element={<Navigate to="/lists" replace />} />
      </Route>
    </Routes>
  )
}
