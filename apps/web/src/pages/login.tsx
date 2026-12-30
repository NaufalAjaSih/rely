import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { IconLogin2 } from '@tabler/icons-react'
import { AuthLayout } from '@/components/auth/auth-layout'
import { FieldError, FieldLabel, PasswordInput } from '@/components/auth/field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { authClient } from '@/lib/auth-client'

type LocationState = { from?: { pathname?: string } } | null

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as LocationState)?.from?.pathname ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    const { error: signInError } = await authClient.signIn.email({
      email: email.trim(),
      password,
    })

    setIsSubmitting(false)

    if (signInError) {
      setError(signInError.message ?? 'Email atau password salah.')
      return
    }

    navigate(from, { replace: true })
  }

  return (
    <AuthLayout
      title="Masuk ke akunmu"
      description="Masukkan email dan password untuk melanjutkan."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <div className="space-y-2">
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            autoFocus
            tabIndex={1}
            placeholder="email@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            tabIndex={2}
            placeholder="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        <FieldError message={error} />

        <Button type="submit" className="mt-1 w-full" disabled={isSubmitting}>
          <IconLogin2 className="size-4" />
          {isSubmitting ? 'Memproses…' : 'Masuk'}
        </Button>
      </form>

      <div className="mt-5 rounded-lg bg-muted px-3 py-2.5 text-center text-sm text-muted-foreground">
        Belum punya akun?{' '}
        <Link
          to="/register"
          className="text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 hover:decoration-foreground dark:decoration-neutral-500"
        >
          Daftar
        </Link>
      </div>
    </AuthLayout>
  )
}
