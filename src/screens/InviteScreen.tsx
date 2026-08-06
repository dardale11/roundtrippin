/* Screen 11 · Partner invitation.
   Both adults are equal editors; the child is a traveller without an account. */

import { useState } from 'react'
import { Icon } from '@/components/Icon'
import { Avatar } from '@/components/Avatar'
import { ScreenHeader } from '@/components/ScreenHeader'
import { useMembers, useTripLink } from '@/data/hooks'
import { enableSharing } from '@/data/sync'
import { remoteConfigured } from '@/data/remote'
import { daysBetween, parse } from '@/lib/format'
import { useNow } from '@/lib/clock'
import { useUI } from '@/store/ui'
import { plural } from '@/lib/format'

export function InviteScreen() {
  const members = useMembers()
  const link = useTripLink()
  const showToast = useUI((s) => s.showToast)
  const now = useNow()
  const [copied, setCopied] = useState(false)
  const [enabling, setEnabling] = useState(false)

  // The trip id is the credential, so the whole URL is the invite.
  const inviteUrl = link
    ? `${window.location.origin}${import.meta.env.BASE_URL}?trip=${link.remoteId}`
    : ''
  const shownLink = inviteUrl.replace(/^https?:\/\//, '')

  const turnOnSharing = async () => {
    setEnabling(true)
    try {
      await enableSharing()
      showToast({ message: 'Sharing on — this trip now syncs' })
    } catch {
      showToast({ message: 'Could not reach the trip server' })
    } finally {
      setEnabling(false)
    }
  }

  const copy = async () => {
    await navigator.clipboard?.writeText(inviteUrl)
    setCopied(true)
    showToast({ message: 'Invite link copied' })
    setTimeout(() => setCopied(false), 2000)
  }

  const share = async () => {
    const data = { title: 'Boston → Japan', url: inviteUrl }
    if (navigator.share) await navigator.share(data).catch(() => undefined)
    else await copy()
  }

  const roleLine = (member: (typeof members)[number]) => {
    if (member.role === 'owner') return 'You · owner'
    if (member.inviteStatus === 'sent' && member.invitedAt) {
      const days = daysBetween(parse(member.invitedAt), now)
      return `Invite sent · ${days <= 0 ? 'today' : `${plural(days, 'day')} ago`}`
    }
    if (member.role === 'traveller') return 'Traveller · no account'
    return 'Editor'
  }

  return (
    <>
      <ScreenHeader compact title="Trip settings" to="/settings" />

      <div className="screen screen--sticky">
        <div className="stack">
          <div>
            <h1 className="display screen-display">Travel together</h1>
            <p className="meta">
              Everyone on the trip sees the same lists and timeline, and can tick things
              off. Children travel with you without an account of their own.
            </p>
          </div>

          <div className="card card--flush divided">
            {members.map((member) => (
              <div key={member.id} className="person-row">
                <Avatar member={member} size={44} />
                <span className="grow">
                  <span className="person-name">{member.name}</span>
                  <span
                    className={`person-role${
                      member.inviteStatus === 'sent' ? ' is-pending' : ''
                    }`}
                  >
                    {roleLine(member)}
                  </span>
                </span>
                {member.inviteStatus === 'sent' && (
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => showToast({ message: `Invite resent to ${member.name}` })}
                  >
                    Resend
                  </button>
                )}
              </div>
            ))}
          </div>

          {link ? (
            <div className="field">
              <span className="label">Invite link</span>
              <div className="invite-pill">
                <span className="invite-link truncate">{shownLink}</span>
                <button
                  type="button"
                  className="btn btn--cream invite-copy"
                  onClick={() => void copy()}
                >
                  <Icon name={copied ? 'check' : 'copy'} size={17} />
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="meta">
                Anyone with this link can view and edit the trip — it is the only
                thing standing between the trip and the world, so send it the way you
                would a door code.
              </p>
            </div>
          ) : (
            <div className="field">
              <span className="label">Invite link</span>
              <p className="meta">
                This trip only exists on this device. Turn sharing on to put it in the
                cloud and get a link the others can open.
              </p>
              <button
                type="button"
                className="btn btn--sage btn--block btn--lg"
                disabled={!remoteConfigured || enabling}
                onClick={() => void turnOnSharing()}
              >
                <Icon name="refresh-cw" size={19} />
                {enabling ? 'Turning on…' : 'Turn on sharing'}
              </button>
              {!remoteConfigured && (
                <p className="error">
                  <Icon name="alert-circle" size={15} />
                  No trip server is configured in this build
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="sticky-bottom">
        <button
          type="button"
          className="btn btn--primary btn--block btn--lg"
          disabled={!link}
          onClick={() => void share()}
        >
          <Icon name="share-2" size={20} /> Share invite
        </button>
        <button type="button" className="btn btn--ghost btn--block">
          Invite by email instead
        </button>
      </div>
    </>
  )
}
