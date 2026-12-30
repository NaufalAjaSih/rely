import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getInitials } from '@/hooks/use-initials'

export type SessionUser = {
  name: string
  email: string
  /** Opsional: belum ada kolom role di Better Auth. */
  is_admin?: boolean
}

export function UserInfo({
  user,
  showEmail = false,
}: {
  user: SessionUser
  showEmail?: boolean
}) {
  return (
    <>
      <Avatar className="h-8 w-8 shrink-0 overflow-hidden rounded-full">
        <AvatarFallback className="rounded-lg bg-neutral-200 text-black dark:bg-neutral-700 dark:text-white">
          {getInitials(user.name)}
        </AvatarFallback>
      </Avatar>
      <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
        <span className="truncate font-medium">{user.name}</span>
        {showEmail && (
          <span className="truncate text-xs text-muted-foreground">
            {user.email}
          </span>
        )}
      </div>
    </>
  )
}
