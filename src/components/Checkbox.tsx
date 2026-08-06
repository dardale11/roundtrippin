import { Icon } from './Icon'

interface CheckboxProps {
  checked: boolean
  onChange?: () => void
  label?: string
  /** 'square' is the 26px terracotta box used by calendar import (screen 10). */
  shape?: 'circle' | 'square'
  /** Draw-only, for rows where the whole row is already the control. */
  decorative?: boolean
}

export function Checkbox({
  checked,
  onChange,
  label,
  shape = 'circle',
  decorative,
}: CheckboxProps) {
  if (decorative) {
    return (
      <span className={`checkbox checkbox--${shape}`} aria-hidden data-checked={checked}>
        {checked && <Icon name="check" size={shape === 'circle' ? 16 : 15} />}
      </span>
    )
  }

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      className={`checkbox checkbox--${shape}`}
      onClick={() => onChange?.()}
    >
      {checked && <Icon name="check" size={shape === 'circle' ? 16 : 15} />}
    </button>
  )
}
