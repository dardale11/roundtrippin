/* Screen 08 · During trip — Today.
   Answers, in order: where are we staying / what's next / where do we go /
   what do we still need. Every link is reachable without opening a form.
   Screens 13 and 14 are this screen with a banner on top and offline copy. */

import { useNavigate } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { Checkbox } from '@/components/Checkbox'
import { SyncBanners } from '@/components/SyncBanners'
import { useCategoryByIcon, useCurrentStay, useItems, useNextEvent } from '@/data/hooks'
import { toggleItem } from '@/data/mutations'
import { useNow } from '@/lib/clock'
import { parse, time, until, weekday } from '@/lib/format'
import { effectiveConnection, useUI } from '@/store/ui'
import { mapsUrl } from '@/lib/links'

export function DuringTrip() {
  const navigate = useNavigate()
  const stay = useCurrentStay()
  const next = useNextEvent()
  const now = useNow()
  const buyCategory = useCategoryByIcon('shopping-basket')
  const buy = useItems(buyCategory?.id)
  const offline = useUI(effectiveConnection) === 'offline'

  const stillToBuy = buy.filter((i) => !i.done)
  // Anything ticked off while offline stays on screen with its pending glyph,
  // so the tap visibly did something rather than making the row disappear.
  const preview = buy.filter((i) => !i.done || i.pendingSync).slice(0, 3)

  return (
    <div className="stack">
      <SyncBanners />

      {stay && (
        <section className="sunset stay-card">
          <p className="kicker on-sunset">
            <Icon name="bed-double" size={16} /> Staying tonight
          </p>
          <button
            type="button"
            className="display stay-name"
            onClick={() => navigate(`/stay/${stay.id}`)}
          >
            {stay.name}
          </button>
          <p className="stay-address">
            {stay.address} · until {weekday(parse(stay.checkOut))}
          </p>
          <div className="row">
            <a
              className="btn btn--cream grow stay-action"
              href={mapsUrl(stay.address, stay.coords)}
              target="_blank"
              rel="noreferrer"
            >
              <Icon name="map-pin" size={19} />
              {offline ? 'Maps · saved map' : 'Maps'}
            </a>
            {stay.bookingUrl && (
              <a
                className="btn grow stay-action stay-action--ghost"
                href={stay.bookingUrl}
                target="_blank"
                rel="noreferrer"
              >
                <Icon name="external-link" size={19} /> Airbnb
              </a>
            )}
          </div>
        </section>
      )}

      {next && (
        <section className="card next-up">
          <p className="kicker">
            Next up · in {until(now, parse(next.startsAt))}
          </p>
          <p className="next-line">
            <span className="next-time">{time(parse(next.startsAt))}</span>
            <span className="next-title">{next.title}</span>
          </p>
          {next.detail && <p className="next-detail">{next.detail}</p>}
          {next.actions && next.actions.length > 0 && (
            <div className="row">
              {next.actions.map((action) => (
                <a
                  key={action.label}
                  className={`btn grow next-action btn--${action.kind === 'sea' ? 'sea' : 'neutral'}`}
                  href={action.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Icon
                    name={action.kind === 'sea' ? 'navigation' : 'ticket'}
                    size={19}
                  />
                  {action.label}
                </a>
              ))}
            </div>
          )}
          {offline && <p className="meta next-offline">Tickets saved offline</p>}
        </section>
      )}

      {!stay && !next && stillToBuy.length === 0 && (
        <p className="blank-note">
          Nothing scheduled for today. Anything you add to the timeline or the lists
          shows up here.
        </p>
      )}

      {stillToBuy.length > 0 && (
        <section className="card buy-card">
          <div className="row buy-head">
            <span className="badge tint-sage">
              <Icon name="shopping-basket" size={18} />
            </span>
            <h2 className="grow buy-title">Still to buy · {stillToBuy.length}</h2>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => navigate(`/category/${buyCategory?.id}`)}
            >
              See all
            </button>
          </div>
          {offline && <p className="meta buy-offline">Saved locally</p>}
          <ul className="buy-list">
            {preview.map((item) => (
              <li key={item.id} className={item.done ? 'is-done' : undefined}>
                <Checkbox
                  checked={item.done}
                  onChange={() => void toggleItem(item)}
                  label={item.title}
                />
                <span className="grow">{item.title}</span>
                {item.pendingSync && (
                  <span className="item-pending">
                    <Icon name="clock" size={13} /> pending sync
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
