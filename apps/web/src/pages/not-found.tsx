import { Link } from 'react-router'
import { IconError404 } from '@tabler/icons-react'
import { Section, SectionIcon } from '@/components/section'
import { buttonVariants } from '@/components/ui/button'

export default function NotFoundPage() {
  return (
    <div className="w-full p-4">
      <Section title="404">
        <div className="flex flex-col items-center gap-4 rounded-lg bg-card p-10 text-center">
          <SectionIcon>
            <IconError404 className="size-5 text-muted-foreground" />
          </SectionIcon>

          <div className="space-y-1">
            <p className="text-sm font-medium">Halaman tidak ditemukan</p>
            <p className="text-xs text-muted-foreground">
              Halaman yang kamu cari belum tersedia (boilerplate).
            </p>
          </div>

          <Link to="/" className={buttonVariants()}>
            Kembali ke Dashboard
          </Link>
        </div>
      </Section>
    </div>
  )
}
