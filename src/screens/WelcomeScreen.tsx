/* First run. Nothing is created until you pick — the app no longer decides
   for you that you wanted a fictional trip about whale watching. */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { loadDemoTrip } from '@/data/db'

export function WelcomeScreen() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const openDemo = async () => {
    setLoading(true)
    await loadDemoTrip()
    navigate('/lists', { replace: true })
  }

  return (
    <div className="screen screen--sticky welcome">
      <div className="stack">
        <div className="welcome-intro">
          <h1 className="display welcome-title">RoundTrippin'</h1>
          <p className="welcome-sub">
            One place for the lists and the timeline — everything you have to do
            before you go, and everything that is actually booked once you are there.
            It works with no signal.
          </p>
        </div>

        <div className="placeholder placeholder--cover">
          <span className="kicker">trip cover photo</span>
        </div>

        <button
          type="button"
          className="btn btn--primary btn--block btn--lg"
          onClick={() => navigate('/new')}
        >
          <Icon name="plus" size={21} strokeWidth={3.25} /> Start a trip
        </button>

        <button
          type="button"
          className="btn btn--neutral btn--block btn--lg"
          disabled={loading}
          onClick={() => void openDemo()}
        >
          {loading ? 'Loading…' : 'Look around an example trip first'}
        </button>

        <p className="meta welcome-note">
          The example is a made-up trip to Boston and Japan. You can clear it and
          start your own at any point from trip settings.
        </p>
      </div>
    </div>
  )
}
