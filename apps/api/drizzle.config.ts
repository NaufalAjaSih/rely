import { defineConfig } from 'drizzle-kit'

// drizzle-kit membaca .env secara otomatis dari direktori kerja saat perintah
// dijalankan (jangan jalankan dari root monorepo — gunakan `bun run db:*`
// yang bekerja di apps/api).
const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error(
    'DATABASE_URL belum diisi. Salin apps/api/.env.example menjadi apps/api/.env ' +
      'lalu isi dengan connection string Supabase.',
  )
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: databaseUrl,
  },
})
