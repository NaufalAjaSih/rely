import { Elysia } from 'elysia'

/**
 * Waktu mulai per-request, di-key oleh objek `Request` itu sendiri.
 * `WeakMap` memastikan entry terbuang otomatis setelah request selesai
 * (dan setelah dihapus eksplisit di `onAfterResponse`).
 */
const requestStartTimes = new WeakMap<Request, number>()

/**
 * Simple request logger untuk development.
 *
 * Mencatat setiap request secara ringkas di terminal:
 *
 * ```text
 * [GET] /api/health -> 200 (3ms)
 * [POST] /api/echo -> 422 (5ms)
 * ```
 *
 * Hanya method, pathname, status, dan durasi yang dicatat — body, header
 * (termasuk `Authorization`), cookie, dan query string tidak pernah di-log,
 * sehingga password/token tidak bisa bocor lewat log.
 *
 * Aktif hanya di non-production (`NODE_ENV !== 'production'`), sesuai
 * kebutuhan boilerplate; di production plugin kosong (tanpa handler)
 * agar tidak ada overhead maupun output berlebih.
 */
export const logger =
  process.env.NODE_ENV === 'production'
    ? new Elysia({ name: 'logger' })
    : new Elysia({ name: 'logger' })
        // `onRequest` tidak punya overload `{ as }`; plugin yang di-`.use()`
        // lebih awal berlaku untuk instance induk secara global.
        .onRequest(({ request }) => {
          requestStartTimes.set(request, performance.now())
        })
        .onAfterResponse({ as: 'global' }, ({ request, set }) => {
          const startedAt = requestStartTimes.get(request)
          requestStartTimes.delete(request)

          const durationMs =
            startedAt === undefined
              ? 0
              : Math.round(performance.now() - startedAt)

          let pathname: string
          try {
            pathname = new URL(request.url).pathname
          } catch {
            pathname = request.url
          }

          const statusCode =
            typeof set.status === 'number' ? set.status : 200

          console.log(
            `[${request.method}] ${pathname} -> ${statusCode} (${durationMs}ms)`,
          )
        })

/** Alias agar penamaan plugin konsisten dengan pola `authPlugin`/`errorHandler`. */
export const loggerPlugin = logger
