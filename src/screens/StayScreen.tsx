/* Screen 09 · Current stay details.
   The address, the door code, the wifi and the host — all readable with no
   connection, which is the whole point of the screen. */

import { useParams } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { ScreenHeader } from '@/components/ScreenHeader'
import { useStay, useStays } from '@/data/hooks'
import { dayMonth, nights, parse, plural, weekdayDayMonth } from '@/lib/format'
import { mapsUrl, telUrl, townOf } from '@/lib/links'

export function StayScreen() {
  const { stayId } = useParams()
  const stay = useStay(stayId)
  const stays = useStays()

  if (!stay) return null

  const checkIn = parse(stay.checkIn)
  const checkOut = parse(stay.checkOut)
  const index = stays.findIndex((s) => s.id === stay.id)

  return (
    <>
      <ScreenHeader compact title={`Stay ${index + 1} of ${stays.length}`} />

      <div className="screen screen--nav">
        <div className="stack">
          <div className="placeholder placeholder--map">
            <span className="kicker">map thumbnail · {townOf(stay.address)}</span>
          </div>

          <div>
            <h1 className="display stay-heading">{stay.name}</h1>
            <p className="meta">
              {weekdayDayMonth(checkIn)} – {weekdayDayMonth(checkOut)} ·{' '}
              {plural(nights(checkIn, checkOut), 'night')}
              {stay.bookingUrl && ' · Airbnb'}
            </p>
          </div>

          <a
            className="btn btn--primary btn--block btn--lg"
            href={mapsUrl(stay.address, stay.coords)}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="map-pin" size={20} />
            {stay.address.split(',')[0]} · Open in Maps
          </a>

          <div className="card card--flush divided">
            {stay.doorCode && (
              <DetailRow icon="key-round" label="Door code" value={stay.doorCode} />
            )}
            {stay.wifi && (
              <DetailRow
                icon="wifi"
                label="Wi-Fi"
                value={`${stay.wifi.network} · ${stay.wifi.password}`}
              />
            )}
            {stay.host && (
              <DetailRow
                icon="phone"
                label="Host"
                value={stay.host.name}
                action={
                  <a className="btn btn--ghost" href={telUrl(stay.host.phone)}>
                    Call
                  </a>
                }
              />
            )}
            {stay.bookingUrl && (
              <DetailRow
                icon="file-text"
                label="Booking & receipt"
                value="Airbnb reservation"
                href={stay.bookingUrl}
              />
            )}
          </div>

          {stay.notes && <p className="sage-block">{stay.notes}</p>}

          {stay.lastSavedOffline && (
            <p className="meta offline-footer">
              <Icon name="download" size={15} /> Saved for offline · last updated{' '}
              {dayMonth(parse(stay.lastSavedOffline))}
            </p>
          )}
        </div>
      </div>
    </>
  )
}

interface DetailRowProps {
  icon: string
  label: string
  value: string
  action?: React.ReactNode
  href?: string
}

function DetailRow({ icon, label, value, action, href }: DetailRowProps) {
  const body = (
    <>
      <Icon name={icon} size={19} className="detail-icon" />
      <span className="grow">
        <span className="detail-label">{label}</span>
        <span className="detail-value">{value}</span>
      </span>
      {action}
      {href && <Icon name="chevron-right" size={18} />}
    </>
  )

  return href ? (
    <a className="detail-row" href={href} target="_blank" rel="noreferrer">
      {body}
    </a>
  ) : (
    <div className="detail-row">{body}</div>
  )
}
