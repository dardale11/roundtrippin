/* Two tabs and the raised Add button. Add is a modal presentation, never a tab. */

import { NavLink } from 'react-router-dom'
import { Icon } from './Icon'
import { useUI } from '@/store/ui'

export function BottomNav() {
  const openSheet = useUI((s) => s.openSheet)

  return (
    <nav className="bottom-nav" aria-label="Main">
      <NavLink to="/lists" className="nav-tab">
        <Icon name="list" size={22} />
        <span>Lists</span>
      </NavLink>

      <button
        type="button"
        className="fab"
        aria-label="Add item"
        onClick={() => openSheet({ kind: 'quick-add' })}
      >
        <Icon name="plus" size={28} strokeWidth={3.25} />
      </button>

      <NavLink to="/timeline" className="nav-tab">
        <Icon name="clock" size={22} />
        <span>Timeline</span>
      </NavLink>
    </nav>
  )
}
