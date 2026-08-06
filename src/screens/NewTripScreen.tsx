/* Screen 01 · New trip — empty state. Create a trip in under a minute.
   No bottom nav here: this screen is pre-trip. */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { useUI } from '@/store/ui'

/** Tapping anywhere on the 52px pill opens the picker, not just the field. */
function openPicker(e: React.MouseEvent<HTMLSpanElement>) {
  const input = e.currentTarget.querySelector('input')
  if (input && e.target !== input) input.showPicker?.()
}

export function NewTripScreen() {
  const navigate = useNavigate()
  const showToast = useUI((s) => s.showToast)
  const [name, setName] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [destination, setDestination] = useState('')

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
                  onChange={(e) => setEnd(e.target.value)}
                />
              </span>
            </label>
          </div>

          {destination === '' ? (
            <button
              type="button"
              className="btn btn--dashed btn--block btn--lg"
              onClick={() => setDestination('Boston')}
            >
              <Icon name="map-pin" size={19} /> Add first destination
            </button>
          ) : (
            <label className="field">
              <span className="label">First destination</span>
              <input
                className="input"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </label>
          )}
        </div>
      </div>

      <div className="sticky-bottom">
        <button
          type="button"
          className="btn btn--primary btn--block btn--lg"
          disabled={name.trim() === '' || start === ''}
          onClick={() => {
            showToast({ message: 'The demo carries one trip — showing Boston → Japan' })
            navigate('/lists')
          }}
        >
          Create trip
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--block"
          onClick={() => navigate('/timeline')}
        >
          <Icon name="mail" size={18} /> Or import bookings from Gmail
        </button>
      </div>
    </>
  )
}
