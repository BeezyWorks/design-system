import React from 'react'
import {TouchableOpacity} from 'react-native'
import {
  ALargeSmall,
  Calendar,
  Book,
  BookOpen,
  ScrollText,
  Library,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Trash2,
  Navigation,
  Plus,
  Clock,
  X,
  Pencil,
  Download,
  Printer,
  Home,
  Compass,
  Bookmark,
  BarChart2,
  SlidersHorizontal,
  ChevronsLeft,
  ChevronsRight,
  Minus,
  AlertCircle,
  FileText,
  Mail,
  ExternalLink,
  Share,
  Copy,
  Check,
  Search,
  EllipsisVertical,
  Star,
  ScanQrCode,
  MapPin,
  GripVertical,
  CircleUserRound,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Headphones,
  Shrink,
  Sunrise,
  CookingPot,
  Scale,
  BookText,
  NotebookPen,
  Maximize2,
  Minimize2,
  PanelRightClose,
  PanelRightOpen,
  PanelLeftClose,
  PanelLeftOpen,
  PanelBottomClose,
  PanelBottomOpen,
  Turtle,
  Rabbit,
  LucideIcon,
} from 'lucide-react-native'
import {AutoScroll, Rings, Shul, Tefillin} from './customIcons'
import {SemanticColor} from '../../colors'
import {useResolvedColor} from '../../theme'

export type IconName =
  | 'calendar-today'
  | 'book'
  | 'book-open'
  | 'scroll-text'
  | 'bookshelf'
  | 'cog'
  | 'settings'
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-back'
  | 'chevron-down'
  | 'chevron-up'
  | 'arrow-back'
  | 'delete'
  | 'navigation'
  | 'add'
  | 'clock-outline'
  | 'close'
  | 'edit'
  | 'download'
  | 'print'
  | 'home'
  | 'compass'
  | 'bookmark'
  | 'bookmark-outline'
  | 'stats-chart'
  | 'sliders'
  | 'chevrons-left'
  | 'chevrons-right'
  | 'remove'
  | 'alert-circle'
  | 'document'
  | 'mail'
  | 'external-link'
  | 'share'
  | 'copy'
  | 'check'
  | 'search'
  | 'more-vertical'
  | 'text-size'
  | 'tefillin'
  | 'star'
  | 'star-outline'
  | 'scan-qr'
  | 'shul'
  | 'map-pin'
  | 'grip-vertical'
  | 'user'
  | 'play'
  | 'pause'
  | 'skip-back'
  | 'skip-forward'
  | 'headphones'
  | 'shrink'
  | 'sunrise'
  | 'cooking-pot'
  | 'rings'
  | 'scale'
  | 'book-text'
  | 'note'
  | 'maximize'
  | 'minimize'
  | 'panel-right-close'
  | 'panel-right-open'
  | 'panel-left-close'
  | 'panel-left-open'
  | 'panel-bottom-close'
  | 'panel-bottom-open'
  | 'turtle'
  | 'rabbit'
  | 'auto-scroll'

const lucideIconForName: Record<IconName, LucideIcon> = {
  'calendar-today': Calendar,
  book: Book,
  'book-open': BookOpen,
  'scroll-text': ScrollText,
  bookshelf: Library,
  cog: Settings,
  settings: Settings,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'chevron-back': ChevronLeft,
  'chevron-down': ChevronDown,
  'chevron-up': ChevronUp,
  'arrow-back': ArrowLeft,
  delete: Trash2,
  navigation: Navigation,
  add: Plus,
  'clock-outline': Clock,
  close: X,
  edit: Pencil,
  download: Download,
  print: Printer,
  home: Home,
  compass: Compass,
  bookmark: Bookmark,
  'bookmark-outline': Bookmark,
  'stats-chart': BarChart2,
  sliders: SlidersHorizontal,
  'chevrons-left': ChevronsLeft,
  'chevrons-right': ChevronsRight,
  remove: Minus,
  'alert-circle': AlertCircle,
  document: FileText,
  mail: Mail,
  'external-link': ExternalLink,
  share: Share,
  copy: Copy,
  check: Check,
  search: Search,
  'more-vertical': EllipsisVertical,
  'text-size': ALargeSmall,
  tefillin: Tefillin,
  star: Star,
  'star-outline': Star,
  'scan-qr': ScanQrCode,
  shul: Shul,
  'map-pin': MapPin,
  'grip-vertical': GripVertical,
  user: CircleUserRound,
  play: Play,
  pause: Pause,
  // Lucide has no "skip 15 s" glyph: these are the circular arrows, and
  // `TransportButton` prints the distance beside them.
  'skip-back': RotateCcw,
  'skip-forward': RotateCw,
  headphones: Headphones,
  shrink: Shrink,
  sunrise: Sunrise,
  'cooking-pot': CookingPot,
  rings: Rings,
  scale: Scale,
  'book-text': BookText,
  note: NotebookPen,
  // A pane grown to take the room and back again (diagonal arrows out / in).
  maximize: Maximize2,
  minimize: Minimize2,
  // A pane folded to a strip at that edge, and opened from it.
  'panel-right-close': PanelRightClose,
  'panel-right-open': PanelRightOpen,
  'panel-left-close': PanelLeftClose,
  'panel-left-open': PanelLeftOpen,
  'panel-bottom-close': PanelBottomClose,
  'panel-bottom-open': PanelBottomOpen,
  // Slow and fast, at either end of a speed control.
  turtle: Turtle,
  rabbit: Rabbit,
  'auto-scroll': AutoScroll,
}

// Lucide draws line glyphs only; an "active" icon (a saved bookmark) is the
// same glyph filled with its own color rather than a second glyph.
const filledIcons: Partial<Record<IconName, true>> = {
  bookmark: true,
  star: true,
  play: true,
  pause: true,
}

export interface IconProps {
  name: IconName
  size?: number
  /** Semantic color token — never a raw hex value. Defaults to
   * `SemanticColor.TextPrimary`. */
  color?: SemanticColor
  onPress?: () => void
  accessibilityLabel?: string
}

export const Icon: React.FunctionComponent<IconProps> = ({
  name,
  size = 24,
  color = SemanticColor.TextPrimary,
  onPress,
  accessibilityLabel,
}) => {
  const resolvedColor = useResolvedColor(color)
  const IconComponent = lucideIconForName[name] ?? Settings
  const icon = (
    <IconComponent
      size={size}
      color={resolvedColor}
      fill={filledIcons[name] ? resolvedColor : 'none'}
    />
  )

  if (!onPress) return icon
  return (
    <TouchableOpacity onPress={onPress} accessibilityLabel={accessibilityLabel}>
      {icon}
    </TouchableOpacity>
  )
}
