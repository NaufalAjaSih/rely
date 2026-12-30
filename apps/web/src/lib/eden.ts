import { treaty } from '@elysiajs/eden'
import type { App } from '@repo/api'

/**
 * Eden Treaty client. `credentials: 'include'` wajib agar cookie session
 * Better Auth ikut terkirim ke endpoint terproteksi (mis. /api/me).
 */
export const api = treaty<App>('http://localhost:3000', {
  fetch: {
    credentials: 'include',
  },
})

export type Api = typeof api
