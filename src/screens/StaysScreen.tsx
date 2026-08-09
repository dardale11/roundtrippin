/* Everywhere you are sleeping, in order. */

import { useNavigate } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { ScreenHeader } from '@/components/ScreenHeader'
import { useStays } from '@/data/hooks'
import { dayMonth, nights, parse, plural } from '@/lib/format'

export function StaysScreen() {
  const navigate = useNavigate()
  const stays = useStays()

  return (
    <>
      <ScreenHeader compact title="Trip settings" to="/settings" />

      <div className="screen screen--sticky">
        <div className="stack">
          <h1 className="display screen-display">Stays</h1>

          {stays.length === 0 ? (
            <p className="blank-note">
              Nowhere added yet. A stay holds the address, door code and wifi — the
              things you need when you arrive with no signal.
            </p>
          ) : (
            <div className="card card--flush divided">
              {stays.map((stay, i) => {
                const from = parse(stay.checkIn)
                const to = parse(stay.checkOut)
                return (
                  <button
                    key={stay.id}
                    type="button"
                    className="detail-row settings-row"
                    onClick={() => navigate(`/stays/${stay.id}`)}
                  >
                    <span className="badge tint-sea">
                      <Icon name="bed-double" size={18} />
                    </span>
                    <span className="grow">
                      <span className="detail-value">{stay.name}</span>
                      <span className="detail-label">
                        {dayMonth(from)} – {dayMonth(to)} · {plural(nights(from, to), 'night')}
                        {stays.length > 1 && ` · stay ${i + 1}`}
                      </span>
                    </span>
                    <Icon name="chevron-right" size={18} />
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <div className="sticky-bottom">
        <button
          type="button"
          className="btn btn--primary btn--block btn--lg"
          onClick={() => navigate('/stays/new')}
        >
          <Icon name="plus" size={21} strokeWidth={3.25} /> Add a stay
        </button>
      </div>
    </>
  )
}
