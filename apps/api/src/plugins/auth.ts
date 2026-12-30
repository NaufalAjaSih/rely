import { Elysia } from 'elysia'
import { auth, type Session, type SessionUser } from '../lib/auth'

export type AuthContext = {
  user: SessionUser
  session: Session
}

type AuthenticatedContext = {
  user: SessionUser
  session: Session
}

/**
 * Plugin auth Elysia.
 *
 * Menyediakan macro `isAuth`:
 * - `isAuth: true` pada sebuah route akan menjalankan `auth.api.getSession`.
 * - Jika belum login, route langsung dijawab `401 Unauthorized` lewat
 *   `status(401)` dari Elysia (early return di `resolve`).
 * - Jika sudah login, `user` dan `session` disuntikkan ke context handler
 *   secara type-safe (resolve mengembalikan object, bukan error).
 *
 * Catatan tipe: di dalam `resolve` macro, context hanya membawa schema route
 * (bukan derive plugin), jadi `getSession` dibaca ulang dari header request
 * langsung. Handler route tetap menerima `user`/`session` yang type-safe
 * karena return type macro ini diteruskan ke `MacroContext` Elysia.
 */
/**
 * Ambil role user secara defensif.
 *
 * Kolom `role` saat ini BELUM ada di schema `user` Better Auth (dan tidak
 * ditambahkan di boilerplate ini). Helper membaca
 * `(user as { role?: string }).role` agar macro `hasRole` tetap type-safe
 * dan berperilaku "deny by default" sampai role benar-benar tersedia.
 */
function getUserRole(user: SessionUser): string | undefined {
  return (user as { role?: string }).role
}

export const authPlugin = new Elysia({ name: 'auth' })
  .macro({
    isAuth: {
      resolve: async ({ headers, status }) => {
        const resolved = await auth.api.getSession({
          headers: headers as unknown as Headers,
        })

        if (!resolved) {
          return status(401, {
            message: 'Unauthorized',
          })
        }

        return {
          user: resolved.user,
          session: resolved.session,
        } satisfies AuthenticatedContext
      },
    },
  })
  .macro(
    /**
     * Persiapan role/permission — BELUM diterapkan ke route mana pun.
     *
     * `hasRole: 'admin'` adalah macro berparameter (fungsi yang menerima
     * nama role lalu mengembalikan object macro). Ia memeriksa session
     * sendiri sehingga mandiri dari `isAuth` (tidak perlu `isAuth: true`
     * bersamaan):
     * - Belum login      -> 401 Unauthorized
     * - Role tidak cocok -> 403 Forbidden (termasuk selama kolom `role`
     *   belum tersedia — deny by default, tidak ada celah diam-diam terbuka)
     * - Role cocok       -> `user` & `session` tersedia di handler
     *
     * Untuk mengaktifkannya nanti, pilih salah satu jalur:
     * 1. Aktifkan plugin `admin` dari Better Auth lalu migrasikan schema
     *    (kolom `role`/`banned` tersedia dari plugin tersebut), atau
     * 2. Tambah kolom `role` manual di tabel `user`
     *    (apps/api/src/db/schema.ts), expose lewat
     *    `user.additionalFields`, lalu jalankan `db:push` (port 5432).
     *
     * @example
     * ```ts
     * .get('/admin-only', ({ user }) => ({ user }), {
     *   hasRole: 'admin',
     *   response: { 200: ..., 401: ..., 403: ... },
     * })
     * ```
     */
    {
      hasRole: (role: string) => ({
        resolve: async ({ headers, status }) => {
          const resolved = await auth.api.getSession({
            headers: headers as unknown as Headers,
          })

          if (!resolved) {
            return status(401, {
              message: 'Unauthorized',
            })
          }

          if (getUserRole(resolved.user) !== role) {
            return status(403, {
              message: 'Forbidden',
            })
          }

          return {
            user: resolved.user,
            session: resolved.session,
          } satisfies AuthenticatedContext
        },
      }),
    },
  )
