/* Screen 05 · Quick Add — the most important interaction.
   Three actions: tap Add → type a title and pick a category → Save.
   Nothing beyond title, category and assignee is shown until More details. */

import { useState } from 'react'
import { Sheet } from '@/components/Sheet'
import { Icon } from '@/components/Icon'
import { useCategories, useMembers } from '@/data/hooks'
import { addItem, removeItemSilently } from '@/data/mutations'
import { useUI } from '@/store/ui'

/** The four the sheet offers by default; the rest live behind More details. */
const SUGGESTED = ['buy', 'pack', 'before', 'book']

interface QuickAddSheetProps {
  categoryId?: string
}

export function QuickAddSheet({ categoryId }: QuickAddSheetProps) {
  const categories = useCategories()
  const members = useMembers()
  const closeSheet = useUI((s) => s.closeSheet)
  const openSheet = useUI((s) => s.openSheet)
  const showToast = useUI((s) => s.showToast)
  const highlight = useUI((s) => s.highlight)

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState(categoryId ?? '')
  const [assignee, setAssignee] = useState<string | 'both'>('')

  const suggested = categories.filter(
    (c) => SUGGESTED.includes(c.id) || c.id === categoryId,
  )
  const valid = title.trim().length > 0 && category !== ''

  const dismiss = () =>
    title.trim().length === 0 || window.confirm('Discard this item?')

  const save = async () => {
    if (!valid) return
    const targets = assignee === 'both' ? members.slice(0, 2).map((m) => m.id) : [assignee]
    const ids = await Promise.all(
      targets.map((who) =>
        addItem({
          title: title.trim(),
          categoryId: category,
          assigneeId: who === '' ? undefined : who,
        }),
      ),
    )
    highlight(ids[0])
    closeSheet()
    showToast({
      message: `Added to ${categories.find((c) => c.id === category)?.name}`,
      actionLabel: 'Undo',
      onAction: () => ids.forEach((id) => void removeItemSilently(id)),
    })
  }

  return (
    <Sheet open onDismiss={closeSheet} confirmDismiss={dismiss} label="Add item">
      <div className="row sheet-head">
        <h2 className="grow sheet-title">Add item</h2>
        <button type="button" className="btn btn--ghost" onClick={closeSheet}>
          Cancel
        </button>
      </div>

      <input
        className="input input--lg"
        autoFocus
        value={title}
        placeholder="What needs doing?"
        aria-label="Title"
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && void save()}
      />

      <p className="label sheet-label">Category</p>
      <div className="chip-row">
        {suggested.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={category === c.id}
            className="chip chip--tap chip--pick-sage"
            onClick={() => setCategory(c.id)}
          >
            <Icon name={c.icon} size={17} />
            {c.name}
          </button>
        ))}
      </div>

      <p className="label sheet-label">For</p>
      <div className="chip-row">
        {members.slice(0, 2).map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={assignee === m.id}
            className="chip chip--tap chip--pick-accent"
            onClick={() => setAssignee(m.id)}
          >
            {m.name}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={assignee === 'both'}
          className="chip chip--tap chip--pick-accent"
          onClick={() => setAssignee('both')}
        >
          Both
        </button>
      </div>

      <button
        type="button"
        className="disclosure"
        onClick={() =>
          openSheet({
            kind: 'item-form',
            categoryId: category || categoryId,
            draftTitle: title,
          })
        }
      >
        <Icon name="chevron-down" size={19} /> More details
      </button>

      <button
        type="button"
        className="btn btn--primary btn--block btn--lg sheet-save"
        disabled={!valid}
        onClick={() => void save()}
      >
        Save
      </button>
    </Sheet>
  )
}
