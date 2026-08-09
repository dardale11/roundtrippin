/* One sheet at a time, over whatever screen is showing. Add is a modal
   presentation, not a tab, so it lives here rather than in the router. */

import { useUI } from '@/store/ui'
import { QuickAddSheet } from '@/sheets/QuickAddSheet'
import { ItemFormSheet } from '@/sheets/ItemFormSheet'
import { ItemDetailSheet } from '@/sheets/ItemDetailSheet'
import { CalendarImportSheet } from '@/sheets/CalendarImportSheet'
import { EventFormSheet } from '@/sheets/EventFormSheet'

export function SheetHost() {
  const sheet = useUI((s) => s.sheet)

  switch (sheet.kind) {
    case 'quick-add':
      return <QuickAddSheet categoryId={sheet.categoryId} />
    case 'item-form':
      return (
        <ItemFormSheet
          key={sheet.itemId ?? 'new'}
          itemId={sheet.itemId}
          categoryId={sheet.categoryId}
          draftTitle={sheet.draftTitle}
        />
      )
    case 'item-detail':
      return <ItemDetailSheet key={sheet.itemId} itemId={sheet.itemId} />
    case 'event-form':
      return <EventFormSheet key={sheet.eventId ?? 'new'} eventId={sheet.eventId} />
    case 'calendar-import':
      return <CalendarImportSheet />
    default:
      return null
  }
}
