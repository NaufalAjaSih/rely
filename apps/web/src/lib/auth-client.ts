import { createAuthClient } from 'better-auth/react'

/**
 * Better Auth client (React) untuk API Elysia di http://localhost:3000.
 * Cookie session otomatis ikut terkirim karena client memakai fetch dengan
 * credentials include secara default di browser.
 */
export const authClient = createAuthClient({
  baseURL: 'http://localhost:3000',
})

export const { signIn, signUp, signOut, useSession } = authClient

export type Session = (typeof authClient)['$Infer']['Session']
export type SessionUser = Session['user']
