import { IconMessageCircle } from '@tabler/icons-react'

export function AppLogo({ name = 'Rely' }: { name?: string }) {
  return (
    <>
      <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
        <IconMessageCircle className="size-5" stroke={2.2} />
      </div>
      <div className="ml-2 grid flex-1 text-left text-sm group-data-[collapsible=icon]:hidden">
        <span className="mb-0.5 truncate leading-tight font-semibold">
          {name}
        </span>
      </div>
    </>
  )
}
