import { useState, type ComponentProps } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

/**
 * Label standar form. App belum punya komponen Label shadcn,
 * jadi dipakai `<label>` biasa dengan gaya yang sama seperti pola field
 * di DESIGN.md §5.2.
 */
export function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor?: string
  children: React.ReactNode
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="flex items-center gap-2 text-sm leading-none font-medium"
    >
      {children}
    </label>
  )
}

/** Pesan error di bawah field — merah hardcoded seperti `InputError` di DESIGN.md. */
export function FieldError({ message }: { message?: string | null }) {
  if (!message) return null
  return <p className="text-sm text-red-600 dark:text-red-400">{message}</p>
}

/** Input password dengan toggle lihat/sembunyikan (Lucide Eye/EyeOff, pola PasswordInput). */
export function PasswordInput({
  className,
  ...props
}: Omit<ComponentProps<typeof Input>, 'type'>) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? 'text' : 'password'}
        className={cn('pr-10', className)}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label={visible ? 'Sembunyikan password' : 'Lihat password'}
        onClick={() => setVisible((value) => !value)}
        className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  )
}
