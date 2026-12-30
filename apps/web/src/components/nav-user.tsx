import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ChevronsUpDown } from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { LogOut, Settings, UserRound } from 'lucide-react'
import { UserInfo, type SessionUser } from '@/components/user-info'
import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { useIsMobile } from '@/hooks/use-mobile'

export function NavUser({ user }: { user: SessionUser }) {
  const { state } = useSidebar()
  const isMobile = useIsMobile()
  const navigate = useNavigate()
  const [isSigningOut, setIsSigningOut] = useState(false)

  async function handleSignOut() {
    setIsSigningOut(true)
    await authClient.signOut()
    navigate('/login', { replace: true })
    setIsSigningOut(false)
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="group h-auto px-2 py-3 text-sidebar-accent-foreground group-data-[collapsible=icon]:p-0! data-popup-open:bg-sidebar-accent"
                data-test="sidebar-menu-button"
              />
            }
          >
            <UserInfo user={user} />
            <ChevronsUpDown className="ml-auto size-4 group-data-[collapsible=icon]:hidden" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="min-w-56 rounded-lg"
            align="end"
            side={
              isMobile
                ? 'bottom'
                : state === 'collapsed'
                  ? 'left'
                  : 'bottom'
            }
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <UserInfo user={user} showEmail={true} />
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <UserRound className="mr-2" />
                Account
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="mr-2" />
                Settings
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              disabled={isSigningOut}
              onClick={() => void handleSignOut()}
            >
              <LogOut className="mr-2" />
              {isSigningOut ? 'Keluar…' : 'Keluar'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
