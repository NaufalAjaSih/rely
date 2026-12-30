import { Link } from 'react-router'
import { AppLogo } from '@/components/app-logo'
import { NavMain } from '@/components/nav-main'
import { NavUser } from '@/components/nav-user'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { useSession } from '@/lib/auth-client'
import { mainNavItems } from '@/lib/nav'

export function AppSidebar() {
  const { isMobile, setOpenMobile } = useSidebar()
  const { data: session } = useSession()

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className="pb-0">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="h-auto px-2 py-3 group-data-[collapsible=icon]:p-0!"
              render={
                <Link
                  to="/"
                  onClick={() => {
                    if (isMobile) {
                      setOpenMobile(false)
                    }
                  }}
                />
              }
            >
              <AppLogo name="Rely" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain label="Menu" items={mainNavItems} />
      </SidebarContent>

      <SidebarFooter>
        {session?.user ? (
          <NavUser
            user={{
              name: session.user.name,
              email: session.user.email,
            }}
          />
        ) : null}
      </SidebarFooter>
    </Sidebar>
  )
}
