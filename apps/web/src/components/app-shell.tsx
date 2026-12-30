import type { ReactNode } from 'react'
import { SidebarProvider } from '@/components/ui/sidebar'

const SIDEBAR_COOKIE_NAME = 'sidebar_state'

function getSidebarDefaultOpen(): boolean {
  if (typeof document === 'undefined') {
    return true
  }

  const match = document.cookie.match(
    new RegExp(`(?:^|;\\s*)${SIDEBAR_COOKIE_NAME}=(true|false)`),
  )

  return match ? match[1] === 'true' : true
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider defaultOpen={getSidebarDefaultOpen()}>
      {children}
    </SidebarProvider>
  )
}
