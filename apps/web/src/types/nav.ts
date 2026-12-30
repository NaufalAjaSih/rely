import type { LucideIcon } from 'lucide-react'

export type NavItem = {
  title: string
  href: string
  icon?: LucideIcon
}

export type NavItemGroup = {
  title: string
  icon?: LucideIcon
  defaultOpen?: boolean
  items: NavItem[]
}

export type NavEntry = NavItem | NavItemGroup
