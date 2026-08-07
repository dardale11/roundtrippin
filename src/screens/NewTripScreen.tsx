/* Screen 01 · New trip. Creates a real, empty trip in under a minute.
   No bottom nav here: this screen is pre-trip. */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { createTrip } from '@/data/db'
import { useTrip } from '@/data/hooks'
import { useUI } from '@/store/ui'

/** Tapping anywhere on the 52px pill opens the picker, not just the field. */
function openPicker(e: React.MouseEvent<HTMLSpanElement>) {
  const input = e.currentTarget.querySelector('input')
  if (input && e.target !== input) input.showPicker?.()
}

export function NewTripScreen() {
  const navigate = useNavigate()
  const existing = useTrip()
  const showToast = useUI((s) => s.showToast)

  const [name, setName] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [destination, setDestination] = useState('')
  const [travellers, setTravellers] = useState('')
  const [saving, setSaving] = useState(false)

  const valid = name.trim() !== '' && start !== ''

  const create = async () => {
    if (!valid) return

    // Creating a trip replaces whatever is on the device, so say so plainly.
    if (
      existing &&
      !window.confirm(
        `This will remove "${existing.name}" and everything in it from this device. Continue?`,
      )
    ) {
      return
    }

    setSaving(true)
    await createTrip({
      name,
      startsOn: start,
      endsOn: end || start,
      destination,
      travellers: travellers.split(',').filter((t) => t.trim() !== ''),
    })
    showToast({ message: `${name.trim()} created — add your first thing` })
    navigate('/lists', { replace: true })
  }

  return (
    <>
      <div className="screen screen--sticky new-trip">
        <div className="stack">
          <div className="new-trip-intro">
            <h1 className="display new-trip-title">Where to?</h1>
            <p className="meta">
              Name it and pick the dates. Everything else can wait until later.
            </p>
          </div>

          <div className="placeholder placeholder--cover">
            <span className="kicker">trip cover photo</span>
          </div>

          <label className="field">
            <span className="label">Trip name</span>
            <input
              className="input"
              value={name}
              autoFocus
              placeholder="Summer '26"
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          <div className="field-pair">
            <label className="field grow">
              <span className="label">From</span>
              <span className="date-button" onClick={openPicker}>
                <Icon name="calendar" size={19} />
                <input
                  type="date"
                  className="date-input"
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                />
              </span>
            </label>
            <label className="field grow">
              <span className="label">To</span>
              <span className="date-button" onClick={openPicker}>
                <Icon name="calendar" size={19} />
                <input
                  type="date"
                  className="date-input"
                  value={end}
                  min={start || undefined}
                  onChange={(e) => setEnd(e.target.value)}
                />
              </span>
            </label>
          </div>

          <label className="field">
            <span className="label">First destination</span>
            <input
              className="input"
              value={destination}
              placeholder="Where are you going?"
              onChange={(e) => setDestination(e.target.value)}
            />
          </label>

          <label className="field">
            <span className="label">Who's coming?</span>
            <input
              className="input"
              value={travellers}
              placeholder="You, and anyone else — separated by commas"
              onChange={(e) => setTravellers(e.target.value)}
            />
            <span className="meta">
              Used to assign things. You can travel alone — leave it empty.
            </span>
          </label>
        </div>
      </div>

      <div className="sticky-bottom">
        <button
          type="button"
          className="btn btn--primary btn--block btn--lg"
          disabled={!valid || saving}
          onClick={() => void create()}
        >
          {saving ? 'Creating…' : 'Create trip'}
        </button>
        {existing && (
          <button
            type="button"
            className="btn btn--ghost btn--block"
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>
        )}
      </div>
    </>
  )
}
