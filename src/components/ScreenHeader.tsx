/* The back row on pushed screens: 44px back button, title (+ optional subtitle),
   and an optional 44px action on the right. */

import { useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { Icon } from './Icon'

interface ScreenHeaderProps {
  title: string
  subtitle?: string
  /** Renders the title small and plain, as on screens 09 and 11. */
  compact?: boolean
  action?: ReactNode
  to?: string
}

export function ScreenHeader({ title, subtitle, compact, action, to }: ScreenHeaderProps) {
  const navigate = useNavigate()

  return (
    <div className="screen-header">
      <button
        type="button"
        className="icon-btn icon-btn--tinted"
        aria-label="Back"
        onClick={() => (to ? navigate(to) : navigate(-1))}
      >
        <Icon name="chevron-left" size={20} />
      </button>

      <div className="grow">
        {compact ? (
          <p className="back-label">{title}</p>
        ) : (
          <h1 className="display screen-title truncate">{title}</h1>
        )}
        {subtitle && <p className="meta">{subtitle}</p>}
      </div>

      {action}
    </div>
  )
}
