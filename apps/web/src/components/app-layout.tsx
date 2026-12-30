import { Outlet, useLocation } from 'react-router'
import type { BreadcrumbItemType } from '@/components/breadcrumbs'
import { AppShell } from '@/components/app-shell'
import { AppSidebar } from '@/components/app-sidebar'
import { AppSidebarHeader } from '@/components/app-sidebar-header'
import { SidebarInset } from '@/components/ui/sidebar'
import { mainNavItems } from '@/lib/nav'

/**
 * Mencari jejak breadcrumb untuk path saat ini dari definisi menu
 * (lib/nav.ts): grup menghasilkan [Grup, Item], item daun menghasilkan
 * [Item]. Path yang tidak ada di menu mendapatkan fallback 404.
 */
function getBreadcrumbs(pathname: string): BreadcrumbItemType[] {
  for (const item of mainNavItems) {
    if ('items' in item) {
      for (const subItem of item.items) {
        if (subItem.href === pathname) {
          return [{ title: item.title }, { title: subItem.title }]
        }
      }
    } else if (item.href === pathname) {
      return [{ title: item.title, href: item.href }]
    }
  }

  return [{ title: 'Dashboard', href: '/' }, { title: 'Tidak ditemukan' }]
}

export function AppLayout() {
  const { pathname } = useLocation()

  return (
    <AppShell>
      <AppSidebar />
      <SidebarInset className="min-w-0 overflow-x-clip">
        <AppSidebarHeader breadcrumbs={getBreadcrumbs(pathname)} />
        <Outlet />
      </SidebarInset>
    </AppShell>
  )
}
