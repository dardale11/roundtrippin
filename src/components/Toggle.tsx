interface ToggleProps {
  on: boolean
  onChange: (on: boolean) => void
  label: string
}

/** 46×28 track, 22px knob. Sage when on, --line-2 when off. */
export function Toggle({ on, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className="toggle"
      onClick={() => onChange(!on)}
    >
      <span className="toggle-knob" />
    </button>
  )
}
