import {
  IconCreditCard,
  IconDevices,
  IconSend,
  IconUsers,
} from '@tabler/icons-react'
import { Section } from '@/components/section'
import { Badge } from '@/components/ui/badge'

/**
 * Dummy dashboard — ganti angka di bawah dengan data dari API
 * saat backend dihubungkan. Pola kartu mengikuti DESIGN.md §8.3.
 */
const stats = [
  { label: 'Total users', value: '1.284', hint: 'Registered accounts', icon: IconUsers },
  { label: 'Active subscriptions', value: '342', hint: 'Currently paying', icon: IconCreditCard },
  { label: 'Working devices', value: '46 / 48', hint: 'Connected WhatsApp sessions', icon: IconDevices },
  { label: 'Sent today', value: '897', hint: '18 failed', icon: IconSend },
]

export default function DashboardPage() {
  return (
    <div className="flex w-full flex-col gap-4 p-4">
      <Section
        title="Ringkasan"
        badge={<Badge variant="secondary">Overview</Badge>}
      >
        <div className="grid grid-cols-2 gap-1 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              data-slot="stat-card"
              className="flex min-h-32 items-center justify-between gap-3 rounded-lg bg-card p-4"
            >
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="mt-2 truncate text-xl font-semibold tracking-tight">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {stat.hint}
                </p>
              </div>

              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <stat.icon className="size-5" />
              </div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
