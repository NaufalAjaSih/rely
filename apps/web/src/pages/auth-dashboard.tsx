import { useCallback, useEffect, useState } from 'react'
import { Section, SectionCard, SectionStat } from '@/components/section'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { authClient, useSession } from '@/lib/auth-client'
import { api } from '@/lib/eden'

type MeUser = {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image: string | null
  createdAt: Date
  updatedAt: Date
}

type EchoResult = { message: string; receivedAt: string }

export default function AuthDashboardPage() {
  const { data: session, refetch } = useSession()
  const user = session?.user

  const [me, setMe] = useState<MeUser | null>(null)
  const [meError, setMeError] = useState<string | null>(null)
  const [message, setMessage] = useState('Halo dari Rely!')
  const [echoResult, setEchoResult] = useState<EchoResult | null>(null)
  const [echoError, setEchoError] = useState<string | null>(null)
  const [isEchoing, setIsEchoing] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function loadMe() {
      const { data, error } = await api.api.me.get()
      if (cancelled) return
      if (error) {
        const message =
          error.status === 401
            ? 'Sesi tidak valid (401). Silakan login ulang.'
            : `Gagal memuat /api/me (status ${error.status}).`
        setMeError(message)
        return
      }
      setMe(data.user)
    }

    void loadMe()
    return () => {
      cancelled = true
    }
  }, [])

  const handleEcho = useCallback(async () => {
    setEchoError(null)
    setIsEchoing(true)
    const { data, error } = await api.api.echo.post({ message: message.trim() })
    setIsEchoing(false)

    if (error) {
      setEchoError(`Gagal memanggil /api/echo (status ${error.status}).`)
      return
    }
    setEchoResult(data)
  }, [message])

  const handleSignOut = useCallback(async () => {
    setIsSigningOut(true)
    await authClient.signOut()
    await refetch()
    setIsSigningOut(false)
  }, [refetch])

  return (
    <div className="flex w-full flex-col gap-4 p-4">
      <Section
        title="Akun"
        badge={user ? <Badge variant="secondary">Terproteksi</Badge> : undefined}
      >
        <SectionCard className="space-y-4">
          {user ? (
            <>
              <div className="space-y-1">
                <p className="text-sm font-medium">
                  Halo, {user.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {user.email} · ID {user.id}
                </p>
                <p className="text-xs text-muted-foreground">
                  Email terverifikasi: {user.emailVerified ? 'ya' : 'belum'} ·
                  Dibuat {new Date(user.createdAt).toLocaleString('id-ID')}
                </p>
              </div>

              <div className="grid gap-1 sm:grid-cols-2">
                <SectionStat label="Nama" value={user.name} />
                <SectionStat label="Email" value={user.email} />
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Memuat profil…</p>
          )}

          <div>
            <Button
              type="button"
              variant="outline"
              onClick={handleSignOut}
              disabled={isSigningOut}
            >
              {isSigningOut ? 'Keluar…' : 'Keluar'}
            </Button>
          </div>
        </SectionCard>
      </Section>

      <Section
        title="GET /api/me"
        badge={<Badge variant="secondary">Eden Treaty</Badge>}
      >
        <SectionCard className="space-y-3">
          {meError ? (
            <p className="text-sm text-red-600 dark:text-red-400">{meError}</p>
          ) : me ? (
            <div className="space-y-1 text-sm">
              <p>
                <span className="font-medium">{me.name}</span>{' '}
                <span className="text-muted-foreground">({me.email})</span>
              </p>
              <p className="text-xs text-muted-foreground">
                id: {me.id} · emailVerified: {String(me.emailVerified)} ·
                dibuat: {me.createdAt.toLocaleString('id-ID')}
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Memuat…</p>
          )}
        </SectionCard>
      </Section>

      <Section
        title="Demo echo"
        badge={<Badge variant="secondary">POST /api/echo</Badge>}
      >
        <SectionCard className="space-y-4">
          <form
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
            onSubmit={(event) => {
              event.preventDefault()
              void handleEcho()
            }}
          >
            <div className="flex-1 space-y-2">
              <label
                htmlFor="echo-message"
                className="flex items-center gap-2 text-sm leading-none font-medium"
              >
                Pesan
              </label>
              <Input
                id="echo-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={280}
                placeholder="Tulis pesan…"
              />
            </div>
            <Button type="submit" disabled={isEchoing || !message.trim()}>
              {isEchoing ? 'Mengirim…' : 'Kirim'}
            </Button>
          </form>

          {echoError ? (
            <p className="text-sm text-red-600 dark:text-red-400">{echoError}</p>
          ) : echoResult ? (
            <div className="space-y-1 rounded-lg bg-muted px-3 py-2.5 text-sm">
              <p className="font-medium">{echoResult.message}</p>
              <p className="text-xs text-muted-foreground">
                Diterima {new Date(echoResult.receivedAt).toLocaleString('id-ID')}
              </p>
            </div>
          ) : null}
        </SectionCard>
      </Section>
    </div>
  )
}
