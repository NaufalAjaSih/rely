import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { useCurrentUrl } from '@/hooks/use-current-url'
import { cn } from '@/lib/utils'
import type { NavEntry, NavItem, NavItemGroup } from '@/types/nav'

const isExternal = (href: string): boolean => /^https?:\/\//.test(href)

function NavLinkBody({ item }: { item: NavItem }) {
  return (
    <>
      {item.icon && <item.icon />}
      <span>{item.title}</span>
    </>
  )
}

export function NavMain({
  items,
  label = 'Platform',
  className,
}: {
  items: NavEntry[]
  label?: string
  className?: string
}) {
  const { isCurrentUrl } = useCurrentUrl()
  const { state, isMobile, setOpenMobile } = useSidebar()
  const isCollapsed = state === 'collapsed' && !isMobile

  const closeMobile = () => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  return (
    <SidebarGroup className={cn('px-2 pt-0 pb-2', className)}>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) =>
          'items' in item ? (
            <SidebarMenuItem key={item.title}>
              {isCollapsed ? (
                <CollapsedNavGroup
                  item={item}
                  isCurrentUrl={isCurrentUrl}
                  onNavigate={closeMobile}
                />
              ) : (
                <Collapsible
                  defaultOpen={item.defaultOpen}
                  className="group/collapsible"
                >
                  <CollapsibleTrigger
                    render={
                      <SidebarMenuButton
                        isActive={item.items.some((subItem) =>
                          isCurrentUrl(subItem.href),
                        )}
                        tooltip={item.title}
                      />
                    }
                  >
                    {item.icon && <item.icon />}
                    <span>{item.title}</span>
                    <ChevronRight className="ml-auto size-4 shrink-0 transition-transform duration-200 group-data-[open]/collapsible:rotate-90" />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {item.items.map((subItem) => (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton
                            isActive={isCurrentUrl(subItem.href)}
                            render={
                              isExternal(subItem.href) ? (
                                <a
                                  href={subItem.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                />
                              ) : (
                                <Link
                                  to={subItem.href}
                                  onClick={closeMobile}
                                />
                              )
                            }
                          >
                            <span>{subItem.title}</span>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </Collapsible>
              )}
            </SidebarMenuItem>
          ) : (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                isActive={isCurrentUrl(item.href)}
                tooltip={{ children: item.title }}
                render={
                  isExternal(item.href) ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  ) : (
                    <Link to={item.href} onClick={closeMobile} />
                  )
                }
              >
                <NavLinkBody item={item} />
              </SidebarMenuButton>
            </SidebarMenuItem>
          ),
        )}
      </SidebarMenu>
    </SidebarGroup>
  )
}

function CollapsedNavGroup({
  item,
  isCurrentUrl,
  onNavigate,
}: {
  item: NavItemGroup
  isCurrentUrl: (href: string) => boolean
  onNavigate: () => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuButton
            isActive={item.items.some((subItem) =>
              isCurrentUrl(subItem.href),
            )}
          />
        }
      >
        {item.icon && <item.icon />}
        <span>{item.title}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="right"
        align="start"
        sideOffset={8}
        className="min-w-56 rounded-lg"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-1.5 py-1">
            {item.title}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {item.items.map((subItem) => (
            <DropdownMenuItem
              key={subItem.title}
              className={cn(
                isCurrentUrl(subItem.href) &&
                  'bg-accent text-accent-foreground',
              )}
              render={
                isExternal(subItem.href) ? (
                  <a
                    className="block w-full cursor-pointer"
                    href={subItem.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                ) : (
                  <Link
                    className="block w-full cursor-pointer"
                    to={subItem.href}
                    onClick={onNavigate}
                  />
                )
              }
            >
              {subItem.icon && <subItem.icon />}
              {subItem.title}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
