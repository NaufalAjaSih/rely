import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from '../db'
import * as schema from '../db/schema'

const webOrigin =
  process.env.WEB_ORIGIN ?? `http://localhost:${process.env.WEB_PORT ?? 5173}`

export const auth = betterAuth({
  appName: 'Rely',
  baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:3000',
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema,
  }),
  emailAndPassword: {
    enabled: true,
  },
  trustedOrigins: [webOrigin],
})

export type Auth = typeof auth
export type SessionUser = Auth['$Infer']['Session']['user']
export type Session = Auth['$Infer']['Session']['session']
