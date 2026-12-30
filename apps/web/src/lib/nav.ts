import {
  Bell,
  BookOpen,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Settings2,
  ShieldCheck,
  Smartphone,
  Webhook,
} from 'lucide-react'
import type { NavEntry } from '@/types/nav'

/**
 * Menu dummy sidebar. Item yang href-nya belum ada halamannya
 * akan membuka halaman 404 — ganti href sesuai halaman yang dibuat.
 */
export const mainNavItems: NavEntry[] = [
  { title: 'Dashboard', href: '/', icon: LayoutDashboard },
  { title: 'Documentation', href: '/documentation', icon: BookOpen },
  { title: 'Live Chat', href: '/live-chat', icon: MessageSquare },
  { title: 'Devices', href: '/devices', icon: Smartphone },
  { title: 'Messages', href: '/messages', icon: Bell },
  { title: 'Admin', href: '/admin', icon: ShieldCheck },
  {
    title: 'Integrations',
    icon: Settings2,
    defaultOpen: true,
    items: [
      { title: 'API Keys', href: '/integrations/api-keys', icon: Settings },
      { title: 'Webhooks', href: '/integrations/webhooks', icon: Webhook },
    ],
  },
]
