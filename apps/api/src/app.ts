import { cors } from '@elysiajs/cors'
import { openapi } from '@elysiajs/openapi'
import { Elysia, t } from 'elysia'
import { auth } from './lib/auth'
import { authPlugin } from './plugins/auth'
import { errorHandler } from './plugins/error-handler'
import { logger } from './plugins/logger'

// Origin frontend yang diizinkan.
// Prioritas: WEB_ORIGIN > CORS_ORIGIN > http://localhost:<WEB_PORT> (default Vite 5173).
const defaultWebOrigin = `http://localhost:${process.env.WEB_PORT ?? 5173}`
const corsOrigins = (
  process.env.WEB_ORIGIN ??
  process.env.CORS_ORIGIN ??
  defaultWebOrigin
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

export const healthResponseSchema = t.Object({
  status: t.Literal('ok'),
  service: t.Literal('api'),
  timestamp: t.String({ format: 'date-time' }),
})

export const echoBodySchema = t.Object({
  message: t.String({
    minLength: 1,
    maxLength: 280,
    description: 'Pesan yang akan dikembalikan oleh API (1-280 karakter).',
  }),
})

export const echoResponseSchema = t.Object({
  message: t.String(),
  receivedAt: t.String({ format: 'date-time' }),
})

export const meResponseSchema = t.Object({
  user: t.Object({
    id: t.String(),
    name: t.String(),
    email: t.String({ format: 'email' }),
    emailVerified: t.Boolean(),
    image: t.Union([t.String(), t.Null()]),
    createdAt: t.Date(),
    updatedAt: t.Date(),
  }),
})

export const unauthorizedResponseSchema = t.Object({
  message: t.Literal('Unauthorized'),
})

export type HealthResponse = typeof healthResponseSchema.static
export type EchoBody = typeof echoBodySchema.static
export type EchoResponse = typeof echoResponseSchema.static
export type MeResponse = typeof meResponseSchema.static

export const app = new Elysia()
  // Logger & error handler global didaftarkan paling awal agar berlaku
  // untuk semua route berikutnya (keduanya memakai `as: 'global'`).
  .use(logger)
  .use(errorHandler)
  .use(
    cors({
      origin: corsOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  )
  .use(authPlugin)
  .use(
    openapi({
      path: '/openapi',
      documentation: {
        info: {
          title: 'Bun Elysia React Monorepo API',
          version: '1.0.0',
          description:
            'API contoh dengan validasi TypeBox, CORS, OpenAPI, Eden Treaty, dan Better Auth.',
        },
        tags: [
          { name: 'System', description: 'Health check layanan.' },
          { name: 'Demo', description: 'Endpoint contoh untuk Eden Treaty.' },
          { name: 'Auth', description: 'Endpoint Better Auth dan profil user.' },
        ],
      },
    }),
  )
  // Handler Better Auth: semua request /api/auth/* diteruskan apa adanya.
  // `.all` (bukan `.mount`) dipakai agar Elysia tetap mengenali prefix-nya
  // sebagai bagian dari route tree aplikasi.
  .all('/api/auth/*', ({ request }) => auth.handler(request))
  .group('/api', (api) =>
    api
      .get(
        '/health',
        (): HealthResponse => ({
          status: 'ok',
          service: 'api',
          timestamp: new Date().toISOString(),
        }),
        {
          response: {
            200: healthResponseSchema,
          },
          detail: {
            tags: ['System'],
            summary: 'Health check',
            description: 'Memeriksa apakah API berjalan dengan normal.',
          },
        },
      )
      .post(
        '/echo',
        ({ body }): EchoResponse => ({
          message: body.message,
          receivedAt: new Date().toISOString(),
        }),
        {
          body: echoBodySchema,
          response: {
            200: echoResponseSchema,
          },
          detail: {
            tags: ['Demo'],
            summary: 'Echo a message',
            description:
              'Memvalidasi body dengan t.Object lalu mengembalikan pesannya.',
          },
        },
      )
      .get(
        '/me',
        ({ user }): MeResponse => ({ user: { ...user, image: user.image ?? null } }),
        {
          isAuth: true,
          response: {
            200: meResponseSchema,
            401: unauthorizedResponseSchema,
          },
          detail: {
            tags: ['Auth'],
            summary: 'Profil user yang sedang login',
            description:
              'Mengembalikan user dari session Better Auth. Memerlukan cookie login (isAuth).',
          },
        },
      ),
  )

// Tipe seluruh instance Elysia, dikonsumsi langsung oleh Eden Treaty di frontend.
export type App = typeof app
