import { Navigate, Outlet, useLocation } from 'react-router'
import { authClient } from '@/lib/auth-client'

type LocationState = { from?: { pathname?: string } } | null

/**
 * Guard route khusus tamu (kebalikan dari `ProtectedRoute`).
 *
 * - Selama session dimuat (`isPending`), tampilkan loading state sederhana
 *   agar halaman login/register tidak sempat berkedip sebelum redirect.
 * - Jika user sudah login, redirect ke halaman asal
 *   (`location.state.from`) bila ada, atau `/`.
 * - Jika belum login, render route anak lewat `<Outlet />`.
 */
export function GuestRoute() {
  const { data: session, isPending } = authClient.useSession()
  const location = useLocation()

  if (isPending) {
    return (
      <div className="flex min-h-svh items-center justify-center p-4">
        <p className="text-sm text-muted-foreground">Memuat sesi…</p>
      </div>
    )
  }

  if (session) {
    const from = (location.state as LocationState)?.from?.pathname || '/'
    return <Navigate to={from} replace />
  }

  return <Outlet />
}
