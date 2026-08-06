/* Ephemeral UI state: which sheet is up, which categories are collapsed, the
   connection the demo is pretending to have, and the undo toast.
   Trip data lives in Dexie, never here. */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Connection = 'online' | 'offline' | 'error'

/** What the FAB and the row taps open. Only one sheet is up at a time. */
export type Sheet =
  | { kind: 'none' }
  | { kind: 'quick-add'; categoryId?: string }
  | { kind: 'item-form'; itemId?: string; categoryId?: string; draftTitle?: string }
  | { kind: 'item-detail'; itemId: string }
  | { kind: 'calendar-import' }

export interface Toast {
  message: string
  actionLabel?: string
  onAction?: () => void
}

interface UIState {
  sheet: Sheet
  openSheet: (sheet: Sheet) => void
  closeSheet: () => void

  /** Collapse state persists per category (README § Interactions). */
  collapsed: Record<string, boolean>
  toggleCollapsed: (categoryId: string) => void

  connection: Connection
  setConnection: (connection: Connection) => void

  toast: Toast | null
  showToast: (toast: Toast) => void
  dismissToast: () => void

  /** The row inserted by the last save, briefly highlighted. */
  highlightId: string | null
  highlight: (id: string) => void
}

let toastTimer: ReturnType<typeof setTimeout> | undefined
let highlightTimer: ReturnType<typeof setTimeout> | undefined

export const useUI = create<UIState>()(
  persist(
    (set) => ({
      sheet: { kind: 'none' },
      openSheet: (sheet) => set({ sheet }),
      closeSheet: () => set({ sheet: { kind: 'none' } }),

      collapsed: {},
      // Categories start collapsed, so an absent entry counts as collapsed.
      toggleCollapsed: (categoryId) =>
        set((s) => ({
          collapsed: { ...s.collapsed, [categoryId]: !(s.collapsed[categoryId] ?? true) },
        })),

      connection: 'online',
      setConnection: (connection) => set({ connection }),

      toast: null,
      showToast: (toast) => {
        clearTimeout(toastTimer)
        toastTimer = setTimeout(() => set({ toast: null }), 5000)
        set({ toast })
      },
      dismissToast: () => {
        clearTimeout(toastTimer)
        set({ toast: null })
      },

      highlightId: null,
      highlight: (id) => {
        clearTimeout(highlightTimer)
        highlightTimer = setTimeout(() => set({ highlightId: null }), 1400)
        set({ highlightId: id })
      },
    }),
    {
      name: 'rt.ui',
      // Sheets and toasts are per-session; only preferences survive a reload.
      partialize: (s) => ({ collapsed: s.collapsed, connection: s.connection }),
    },
  ),
)
