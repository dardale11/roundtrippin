/* Lucide, addressed by the kebab-case names the design uses.
   stroke-width is 2.75 everywhere, 3.25 for checks and the FAB plus. */

import {
  AlertCircle,
  ArrowUp,
  Backpack,
  BedDouble,
  Bell,
  Calendar,
  CalendarPlus,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  CloudOff,
  Copy,
  Delete,
  Download,
  Ellipsis,
  ExternalLink,
  FileText,
  KeyRound,
  Link,
  List,
  LocateFixed,
  Mail,
  MapPin,
  Navigation,
  Pencil,
  Phone,
  Pill,
  Plane,
  PlaneTakeoff,
  Plus,
  Radar,
  RefreshCw,
  RefreshCwOff,
  Settings2,
  Share2,
  ShoppingBasket,
  Ship,
  Sun,
  Ticket,
  Trash2,
  Utensils,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const registry = {
  'alert-circle': AlertCircle,
  'arrow-up': ArrowUp,
  backpack: Backpack,
  'bed-double': BedDouble,
  bell: Bell,
  calendar: Calendar,
  'calendar-plus': CalendarPlus,
  check: Check,
  'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'clipboard-check': ClipboardCheck,
  clock: Clock,
  'cloud-off': CloudOff,
  copy: Copy,
  delete: Delete,
  download: Download,
  ellipsis: Ellipsis,
  'external-link': ExternalLink,
  'file-text': FileText,
  'key-round': KeyRound,
  link: Link,
  list: List,
  'locate-fixed': LocateFixed,
  mail: Mail,
  'map-pin': MapPin,
  navigation: Navigation,
  pencil: Pencil,
  phone: Phone,
  pill: Pill,
  plane: Plane,
  'plane-takeoff': PlaneTakeoff,
  plus: Plus,
  radar: Radar,
  'refresh-cw': RefreshCw,
  'refresh-cw-off': RefreshCwOff,
  'settings-2': Settings2,
  'share-2': Share2,
  ship: Ship,
  'shopping-basket': ShoppingBasket,
  sun: Sun,
  ticket: Ticket,
  'trash-2': Trash2,
  utensils: Utensils,
  wifi: Wifi,
  'wifi-off': WifiOff,
  x: X,
} satisfies Record<string, LucideIcon>

export type IconName = keyof typeof registry

interface IconProps {
  name: IconName | string
  size?: number
  strokeWidth?: number
  className?: string
}

export function Icon({ name, size = 19, strokeWidth, className }: IconProps) {
  const Glyph = registry[name as IconName]
  if (!Glyph) return null
  return (
    <Glyph
      size={size}
      strokeWidth={strokeWidth ?? (name === 'check' ? 3.25 : 2.75)}
      className={className}
      aria-hidden
    />
  )
}
