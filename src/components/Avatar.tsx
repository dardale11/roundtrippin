import type { Member, Tint } from '@/data/types'

interface AvatarProps {
  member?: Member
  size?: number
}

/** 28px initial avatar on list rows, 44–64px in the people card. */
export function Avatar({ member, size = 28 }: AvatarProps) {
  if (!member) return null
  return (
    <span
      className={`avatar tint-${member.tint satisfies Tint}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.43) }}
      title={member.name}
    >
      {member.initial}
    </span>
  )
}
