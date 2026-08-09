/* Rename, add and remove the lists themselves. The six you start with are a
   sensible default, not a rule. */

import { useState } from 'react'
import { Icon } from '@/components/Icon'
import { ScreenHeader } from '@/components/ScreenHeader'
import { useCategories } from '@/data/hooks'
import { addCategory, deleteCategory, updateCategory } from '@/data/mutations'

export function ListsSettingsScreen() {
  const categories = useCategories()
  const [newList, setNewList] = useState('')

  const add = () => {
    if (!newList.trim()) return
    void addCategory(newList)
    setNewList('')
  }

  return (
    <>
      <ScreenHeader compact title="Trip settings" to="/settings" />

      <div className="screen screen--nav">
        <div className="stack">
          <div>
            <h1 className="display screen-display">Lists</h1>
            <p className="meta">Tap a name to change it.</p>
          </div>

          <div className="card card--flush divided">
            {categories.map((category) => (
              <div key={category.id} className="person-row">
                <span className={`badge tint-${category.tint}`}>
                  <Icon name={category.icon} size={18} />
                </span>
                <input
                  className="inline-input grow"
                  value={category.name}
                  aria-label={`Name for ${category.name}`}
                  onChange={(e) => void updateCategory(category.id, { name: e.target.value })}
                />
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Delete ${category.name}`}
                  onClick={() => {
                    const count = category.counts.total
                    const warning =
                      count > 0
                        ? `Delete "${category.name}" and the ${count} things on it?`
                        : `Delete "${category.name}"?`
                    if (window.confirm(warning)) void deleteCategory(category.id)
                  }}
                >
                  <Icon name="trash-2" size={17} />
                </button>
              </div>
            ))}
          </div>

          <div className="row add-row">
            <input
              className="input grow"
              value={newList}
              placeholder="Add a list"
              onChange={(e) => setNewList(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && add()}
            />
            <button
              type="button"
              className="btn btn--neutral"
              disabled={!newList.trim()}
              onClick={add}
            >
              <Icon name="plus" size={19} /> Add
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
