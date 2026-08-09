/* Everything about the trip itself: what it is called, when it is, where it
   goes and who is coming. All of it editable after the fact — a trip that
   cannot be corrected is not much use. */

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { Avatar } from '@/components/Avatar'
import { ScreenHeader } from '@/components/ScreenHeader'
import { useMembers, useTrip } from '@/data/hooks'
import { addMember, removeMember, updateMember, updateTrip } from '@/data/mutations'
import { useUI } from '@/store/ui'

export function EditTripScreen() {
  const navigate = useNavigate()
  const trip = useTrip()
  const members = useMembers()
  const showToast = useUI((s) => s.showToast)

  const [name, setName] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [destinations, setDestinations] = useState('')
  const [newTraveller, setNewTraveller] = useState('')

  // Fill in once the trip arrives from Dexie, then leave the fields alone.
  useEffect(() => {
    if (!trip) return
    setName(trip.name)
    setStart(trip.startsOn)
    setEnd(trip.endsOn)
    setDestinations(trip.destinations.join(', '))
  }, [trip?.id])

  if (!trip) return null

  const valid = name.trim() !== '' && start !== ''

  const save = async () => {
    if (!valid) return
    await updateTrip(trip.id, {
      name: name.trim(),
      startsOn: start,
      endsOn: end || start,
      destinations: destinations
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean),
    })
    showToast({ message: 'Trip updated' })
    navigate(-1)
  }

  return (
    <>
      <ScreenHeader compact title="Trip settings" to="/settings" />

      <div className="screen screen--sticky">
        <div className="stack">
          <h1 className="display screen-display">Trip details</h1>

          <label className="field">
            <span className="label">Trip name</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </label>

          <div className="field-pair">
            <label className="field grow">
              <span className="label">From</span>
              <input
                type="date"
                className="input"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </label>
            <label className="field grow">
              <span className="label">To</span>
              <input
                type="date"
                className="input"
                value={end}
                min={start || undefined}
                onChange={(e) => setEnd(e.target.value)}
              />
            </label>
          </div>

          <label className="field">
            <span className="label">Destinations</span>
            <input
              className="input"
              value={destinations}
              placeholder="Athens, Naxos"
              onChange={(e) => setDestinations(e.target.value)}
            />
            <span className="meta">
              Comma separated. The first one names the countdown.
            </span>
          </label>

          <div className="field">
            <span className="label">Travelling</span>
            <div className="card card--flush divided">
              {members.map((member) => (
                <div key={member.id} className="person-row">
                  <Avatar member={member} size={38} />
                  <input
                    className="inline-input grow"
                    value={member.name}
                    aria-label={`Name for ${member.name}`}
                    onChange={(e) => void updateMember(member.id, { name: e.target.value })}
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Remove ${member.name}`}
                    onClick={() => {
                      if (window.confirm(`Remove ${member.name} from the trip?`)) {
                        void removeMember(member.id)
                      }
                    }}
                  >
                    <Icon name="x" size={18} />
                  </button>
                </div>
              ))}
            </div>

            <div className="row add-row">
              <input
                className="input grow"
                value={newTraveller}
                placeholder="Add someone"
                onChange={(e) => setNewTraveller(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newTraveller.trim()) {
                    void addMember(newTraveller)
                    setNewTraveller('')
                  }
                }}
              />
              <button
                type="button"
                className="btn btn--neutral"
                disabled={!newTraveller.trim()}
                onClick={() => {
                  void addMember(newTraveller)
                  setNewTraveller('')
                }}
              >
                <Icon name="plus" size={19} /> Add
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="sticky-bottom">
        <button
          type="button"
          className="btn btn--primary btn--block btn--lg"
          disabled={!valid}
          onClick={() => void save()}
        >
          Save trip details
        </button>
      </div>
    </>
  )
}
