/* Add or edit somewhere you are sleeping. This is the screen that has to work
   with no signal, so everything on it — address, door code, wifi, host — is
   typed in once and stored on the device. */

import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { ScreenHeader } from '@/components/ScreenHeader'
import { usePhase, useStay } from '@/data/hooks'
import { deleteStay, saveStay } from '@/data/mutations'
import { dayKey } from '@/lib/format'
import { useUI } from '@/store/ui'

export function StayFormScreen() {
  const { stayId } = useParams()
  const navigate = useNavigate()
  const existing = useStay(stayId === 'new' ? undefined : stayId)
  const phase = usePhase()
  const showToast = useUI((s) => s.showToast)

  const [name, setName] = useState('')
  const [region, setRegion] = useState('')
  const [address, setAddress] = useState('')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [doorCode, setDoorCode] = useState('')
  const [wifiName, setWifiName] = useState('')
  const [wifiPass, setWifiPass] = useState('')
  const [hostName, setHostName] = useState('')
  const [hostPhone, setHostPhone] = useState('')
  const [bookingUrl, setBookingUrl] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (existing) {
      setName(existing.name)
      setRegion(existing.region)
      setAddress(existing.address)
      setCheckIn(existing.checkIn.slice(0, 10))
      setCheckOut(existing.checkOut.slice(0, 10))
      setDoorCode(existing.doorCode ?? '')
      setWifiName(existing.wifi?.network ?? '')
      setWifiPass(existing.wifi?.password ?? '')
      setHostName(existing.host?.name ?? '')
      setHostPhone(existing.host?.phone ?? '')
      setBookingUrl(existing.bookingUrl ?? '')
      setNotes(existing.notes ?? '')
    } else if (phase) {
      setCheckIn(dayKey(phase.starts))
      setCheckOut(dayKey(phase.ends))
    }
  }, [existing?.id, phase?.starts.getTime()])

  const valid = name.trim() !== '' && checkIn !== '' && checkOut !== ''

  const save = async () => {
    if (!valid) return
    await saveStay({
      id: existing?.id,
      sortIndex: existing?.sortIndex,
      name: name.trim(),
      region: region.trim() || name.trim(),
      address: address.trim(),
      checkIn: `${checkIn}T15:00`,
      checkOut: `${checkOut}T10:00`,
      doorCode: doorCode.trim() || undefined,
      wifi: wifiName.trim() ? { network: wifiName.trim(), password: wifiPass.trim() } : undefined,
      host: hostName.trim() ? { name: hostName.trim(), phone: hostPhone.trim() } : undefined,
      bookingUrl: bookingUrl.trim() || undefined,
      notes: notes.trim() || undefined,
    })
    showToast({ message: existing ? 'Stay updated' : 'Stay added' })
    navigate('/stays')
  }

  return (
    <>
      <ScreenHeader compact title="Stays" to="/stays" />

      <div className="screen screen--sticky">
        <div className="stack">
          <h1 className="display screen-display">
            {existing ? 'Edit stay' : 'Add a stay'}
          </h1>

          <label className="field">
            <span className="label">Name</span>
            <input
              className="input"
              value={name}
              autoFocus
              placeholder="Sea Glass Cottage"
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          <label className="field">
            <span className="label">Address</span>
            <input
              className="input"
              value={address}
              placeholder="18 Bayberry Ln, Wellfleet"
              onChange={(e) => setAddress(e.target.value)}
            />
          </label>

          <label className="field">
            <span className="label">Area</span>
            <input
              className="input"
              value={region}
              placeholder="Cape Cod"
              onChange={(e) => setRegion(e.target.value)}
            />
            <span className="meta">Shown as the header while you are staying here.</span>
          </label>

          <div className="field-pair">
            <label className="field grow">
              <span className="label">Check in</span>
              <input
                type="date"
                className="input"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
              />
            </label>
            <label className="field grow">
              <span className="label">Check out</span>
              <input
                type="date"
                className="input"
                value={checkOut}
                min={checkIn || undefined}
                onChange={(e) => setCheckOut(e.target.value)}
              />
            </label>
          </div>

          <label className="field">
            <span className="label">Door code</span>
            <input
              className="input"
              value={doorCode}
              placeholder="4 9 2 7"
              onChange={(e) => setDoorCode(e.target.value)}
            />
          </label>

          <div className="field-pair">
            <label className="field grow">
              <span className="label">Wi-Fi network</span>
              <input
                className="input"
                value={wifiName}
                onChange={(e) => setWifiName(e.target.value)}
              />
            </label>
            <label className="field grow">
              <span className="label">Password</span>
              <input
                className="input"
                value={wifiPass}
                onChange={(e) => setWifiPass(e.target.value)}
              />
            </label>
          </div>

          <div className="field-pair">
            <label className="field grow">
              <span className="label">Host</span>
              <input
                className="input"
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
              />
            </label>
            <label className="field grow">
              <span className="label">Phone</span>
              <input
                className="input"
                type="tel"
                value={hostPhone}
                onChange={(e) => setHostPhone(e.target.value)}
              />
            </label>
          </div>

          <label className="field">
            <span className="label">Booking link</span>
            <input
              className="input"
              type="url"
              inputMode="url"
              value={bookingUrl}
              placeholder="https://"
              onChange={(e) => setBookingUrl(e.target.value)}
            />
          </label>

          <label className="field">
            <span className="label">Notes</span>
            <textarea
              className="input input--tall"
              value={notes}
              placeholder="Bins go out Thursday. Beach passes in the kitchen drawer."
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>

          {existing && (
            <button
              type="button"
              className="btn btn--ghost btn--block"
              onClick={() => {
                if (window.confirm(`Remove "${existing.name}"?`)) {
                  void deleteStay(existing.id)
                  navigate('/stays')
                }
              }}
            >
              <Icon name="trash-2" size={18} /> Delete this stay
            </button>
          )}
        </div>
      </div>

      <div className="sticky-bottom">
        <button
          type="button"
          className="btn btn--primary btn--block btn--lg"
          disabled={!valid}
          onClick={() => void save()}
        >
          {existing ? 'Save stay' : 'Add stay'}
        </button>
      </div>
    </>
  )
}
