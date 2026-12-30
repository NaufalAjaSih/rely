import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

// `prepare: false` wajib untuk Supabase Transaction Pooler (port 6543):
// prepared statement tidak didukung oleh pooler.
const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error(
    'DATABASE_URL belum diisi. Salin apps/api/.env.example menjadi apps/api/.env ' +
      'lalu isi dengan connection string Supabase (port 6543 Transaction Pooler ' +
      'atau 5432 Direct Connection).',
  )
}

const client = postgres(connectionString, { prepare: false })

export const db = drizzle(client, { schema })

export type Database = typeof db
