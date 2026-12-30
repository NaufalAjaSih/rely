import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { authClient } from '@/lib/auth-client'

/**
 * Guard route terproteksi. Selama session dimuat menampilkan loading
 * minimal; jika belum login redirect ke /login sambil menyimpan lokasi
 * asal agar setelah login user kembali ke halaman tersebut.
 */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession()
  const location = useLocation()

  if (isPending) {
    return (
      <div className="flex min-h-svh items-center justify-center p-4">
        <p className="text-sm text-muted-foreground">Memuat sesi…</p>
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <>{children}</>
}
