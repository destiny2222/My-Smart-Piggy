import {
  Bell,
  CircleCheck,
  CircleX,
  ClipboardCheck,
  Clock,
  Flame,
  Gift,
  Info,
  Lightbulb,
  Megaphone,
  MinusCircle,
  Trophy,
  Undo2,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { Tone } from '@/lib/piggy/notification'

export function notificationIcon(type: string): LucideIcon {
  switch (type) {
    case 'deposit_approved':
    case 'withdrawal_paid':
      return CircleCheck
    case 'deposit_rejected':
    case 'withdrawal_rejected':
      return CircleX
    case 'balance_deducted':
      return MinusCircle
    case 'deduction_cancelled':
      return Undo2
    case 'partner_saved':
      return Flame
    case 'milestone':
    case 'partner_milestone':
      return Trophy
    case 'weekly_report':
    case 'monthly_summary':
      return ClipboardCheck
    case 'connection_request':
      return UserPlus
    case 'connection_accepted':
      return Users
    case 'reminder':
    case 'partner_nudge':
    case 'streak_expiring':
      return Clock
    case 'announcement':
      return Megaphone
    case 'saving_tip':
      return Lightbulb
    case 'service_notice':
      return Info
    case 'offer':
      return Gift
    default:
      return Bell
  }
}

export function notificationToneClass(tone: Tone): string {
  switch (tone) {
    case 'success':
      return 'bg-success/10 text-success'
    case 'warning':
      return 'bg-warning/12 text-warning'
    case 'danger':
      return 'bg-destructive/10 text-destructive'
    default:
      return 'bg-brand/10 text-brand'
  }
}
