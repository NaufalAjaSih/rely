import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { IconUserPlus } from '@tabler/icons-react'
import { AuthLayout } from '@/components/auth/auth-layout'
import { FieldError, FieldLabel, PasswordInput } from '@/components/auth/field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { authClient } from '@/lib/auth-client'

export default function RegisterPage() {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak sama.')
      return
    }

    setIsSubmitting(true)

    const { error: signUpError } = await authClient.signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
    })

    setIsSubmitting(false)

    if (signUpError) {
      setError(signUpError.message ?? 'Pendaftaran gagal.')
      return
    }

    navigate('/', { replace: true })
  }

  return (
    <AuthLayout
      title="Buat akun baru"
      description="Isi data di bawah untuk mulai menggunakan Rely."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <div className="space-y-2">
          <FieldLabel htmlFor="name">Nama</FieldLabel>
          <Input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            autoFocus
            tabIndex={1}
            placeholder="Nama lengkap"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            tabIndex={2}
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
            autoComplete="new-password"
            tabIndex={3}
            placeholder="Minimal 8 karakter"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <FieldLabel htmlFor="confirm-password">Konfirmasi password</FieldLabel>
          <PasswordInput
            id="confirm-password"
            name="confirm-password"
            autoComplete="new-password"
            tabIndex={4}
            placeholder="Ulangi password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />
        </div>

        <FieldError message={error} />

        <Button type="submit" className="mt-1 w-full" disabled={isSubmitting}>
          <IconUserPlus className="size-4" />
          {isSubmitting ? 'Memproses…' : 'Daftar'}
        </Button>
      </form>

      <div className="mt-5 rounded-lg bg-muted px-3 py-2.5 text-center text-sm text-muted-foreground">
        Sudah punya akun?{' '}
        <Link
          to="/login"
          className="text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 hover:decoration-foreground dark:decoration-neutral-500"
        >
          Masuk
        </Link>
      </div>
    </AuthLayout>
  )
}
