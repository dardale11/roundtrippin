/* Screen 11 · Partner invitation.
   Both adults are equal editors; the child is a traveller without an account. */

import { useState } from 'react'
import { Icon } from '@/components/Icon'
import { Avatar } from '@/components/Avatar'
import { ScreenHeader } from '@/components/ScreenHeader'
import { useMembers } from '@/data/hooks'
import { inviteLink } from '@/data/seed'
import { daysBetween, parse } from '@/lib/format'
import { useNow } from '@/lib/clock'
import { useUI } from '@/store/ui'
import { plural } from '@/lib/format'

export function InviteScreen() {
  const members = useMembers()
  const showToast = useUI((s) => s.showToast)
  const now = useNow()
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard?.writeText(`https://${inviteLink}`)
    setCopied(true)
    showToast({ message: 'Invite link copied' })
    setTimeout(() => setCopied(false), 2000)
  }

  const share = async () => {
    const data = { title: 'Boston → Japan', url: `https://${inviteLink}` }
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

          <div className="field">
            <span className="label">Invite link</span>
            <div className="invite-pill">
              <span className="invite-link truncate">{inviteLink}</span>
              <button type="button" className="btn btn--cream invite-copy" onClick={() => void copy()}>
                <Icon name={copied ? 'check' : 'copy'} size={17} />
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="meta">
              Anyone with the link can view and edit. Expires in 7 days.
            </p>
          </div>
        </div>
      </div>

      <div className="sticky-bottom">
        <button
          type="button"
          className="btn btn--primary btn--block btn--lg"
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
