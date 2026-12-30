import type { ReactNode } from 'react'
import { AppLogo } from '@/components/app-logo'
import { ThemeToggle } from '@/components/theme-toggle'

/**
 * Layout auth sederhana mengikuti pola di DESIGN.md §7:
 * header h-16 + kartu Section `max-w-md` terpusat.
 */
export function AuthLayout({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="flex h-16 items-center border-b border-sidebar-border/50 px-4 sm:px-6">
        <AppLogo name="Rely" />
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-xl bg-muted p-1">
          <div className="w-full space-y-1 rounded-lg">
            <div className="flex h-10 items-center rounded-lg bg-card px-3">
              <p className="text-sm font-medium text-muted-foreground">{title}</p>
            </div>
            <div className="rounded-lg bg-card p-5 sm:p-6">
              {description ? (
                <p className="mb-5 text-sm text-muted-foreground">{description}</p>
              ) : null}
              {children}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
