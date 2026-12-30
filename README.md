# Bun Elysia React Monorepo

Boilerplate monorepo full-stack TypeScript dengan **Bun Workspaces**, **ElysiaJS**, **React + Vite**, dan **Eden Treaty** untuk komunikasi API yang type-safe tanpa code generation.

## Teknologi

Versi yang terpasang dan teruji (Desember 2026):

| Bagian | Paket |
| --- | --- |
| Runtime & workspace | Bun `1.5.0` |
| Backend | Elysia `1.4.34`, `@elysiajs/cors` `1.4.3`, `@elysiajs/openapi` `1.4.17` |
| Frontend | React `19.3.1`, React DOM `19.3.1`, Vite `8.4.6`, `@vitejs/plugin-react` `6.4.0` |
| Type-safe client | `@elysiajs/eden` `1.4.9` |
| Bahasa | TypeScript `7.1.2` |
| Tooling root | `concurrently` `10.1.0` |

## Struktur Folder

```text
.
├── apps
│   ├── api
│   │   ├── .env.example
│   │   ├── package.json          # @repo/api — export tipe App lewat "exports"
│   │   ├── tsconfig.json
│   │   └── src
│   │       ├── app.ts            # instance Elysia, schema, route, export type App
│   │       └── index.ts          # entry point server (app.listen)
│   └── web
│       ├── index.html
│       ├── package.json          # @repo/web — dependency "@repo/api": "workspace:*"
│       ├── public/favicon.svg
│       ├── tsconfig.json
│       ├── tsconfig.app.json     # konfigurasi TS untuk src (React + tipe @repo/api)
│       ├── tsconfig.node.json    # konfigurasi TS untuk vite.config.ts
│       ├── vite.config.ts
│       └── src
│           ├── App.tsx           # demo GET /api/health & POST /api/echo via Eden
│           ├── index.css
│           ├── lib/eden.ts       # treaty<App>('http://localhost:3000')
│           └── main.tsx
├── packages/                     # kosong; siap diisi paket shared jika nanti dibutuhkan
├── bun.lock
├── package.json
└── tsconfig.base.json
```

`packages/shared` belum dibuat karena belum diperlukan: web mengonsumsi tipe `App` (dan tipe respons) langsung dari `apps/api` melalui Eden. Jika nanti ada konstanta/tipe yang benar-benar dipakai bersama, cukup buat `packages/shared` dan daftarkan sebagai dependency `workspace:*`; glob `packages/*` di root sudah siap.

## Prasyarat

- [Bun](https://bun.sh) `>= 1.5.0` (diuji dengan `1.5.0`)
- Port `3000` (API) dan `5173` (web) tersedia

## Menjalankan Project

```bash
# 1. Install semua dependency workspace
bun install

# 2. Jalankan API dan web secara bersamaan
bun run dev
```

Setelah berjalan:

| Layanan | URL |
| --- | --- |
| Frontend (Vite) | <http://localhost:5173> |
| API (Elysia) | <http://localhost:3000> |
| Health check | <http://localhost:3000/api/health> |
| OpenAPI UI | <http://localhost:3000/openapi> |
| OpenAPI JSON | <http://localhost:3000/openapi/json> |

Ingin menjalankan terpisah di dua terminal?

```bash
bun run dev:api   # hanya apps/api (watch mode)
bun run dev:web   # hanya apps/web (Vite)
```

### Jika port 5173 sudah dipakai

Vite memakai `strictPort: true` agar origin CORS tidak berubah diam-diam. Jalankan di port lain lewat `WEB_PORT`:

```bash
WEB_PORT=5174 bun run dev
```

Secara default API mengizinkan origin `http://localhost:<WEB_PORT>`, sehingga CORS otomatis mengikuti. Untuk mengatur daftar origin secara manual, gunakan `CORS_ORIGIN` (pisahkan dengan koma).

### Environment variable

Contoh konfigurasi ada di `apps/api/.env.example` (salin ke `apps/api/.env` bila perlu):

| Variable | Default | Keterangan |
| --- | --- | --- |
| `PORT` | `3000` | Port server Elysia |
| `HOST` | `localhost` | Host server Elysia |
| `WEB_PORT` | `5173` | Port Vite; juga menjadi origin CORS default |
| `CORS_ORIGIN` | `http://localhost:<WEB_PORT>` | Daftar origin CORS, dipisahkan koma |

Port API (`http://localhost:3000`) ditulis langsung di `apps/web/src/lib/eden.ts` sesuai kontrak `treaty<App>('http://localhost:3000')`. Jika `PORT` API diubah, ubah URL tersebut juga.

## Script Root

| Script | Perintah | Fungsi |
| --- | --- | --- |
| `bun run dev` | `concurrently ... "bun run dev:api" "bun run dev:web"` | Menjalankan API dan web bersamaan (`--kill-others`) |
| `bun run dev:api` | `bun run --filter '@repo/api' dev` | Menjalankan API dengan `bun --watch` |
| `bun run dev:web` | `bun run --filter '@repo/web' dev` | Menjalankan Vite dev server |
| `bun run build` | `bun run --filter '*' build` | Build API ke `apps/api/dist` dan web ke `apps/web/dist` |
| `bun run typecheck` | `bun run --filter '*' typecheck` | Typecheck seluruh workspace (`tsc`) |
| `bun run start:api` | `bun run --filter '@repo/api' start` | Menjalankan hasil build API (`bun dist/index.js`) |

Contoh alur build dan menjalankan API produksi:

```bash
bun run typecheck
bun run build
bun run start:api
```

Preview hasil build frontend:

```bash
bun run --filter '@repo/web' preview
```

## Endpoint API

### `GET /api/health`

Mengembalikan status layanan. Response schema: `healthResponseSchema`.

```json
{
  "status": "ok",
  "service": "api",
  "timestamp": "2026-12-28T02:30:54.510Z"
}
```

### `POST /api/echo`

Memvalidasi body dengan `t.Object`, lalu mengembalikan pesan.

```ts
body: t.Object({
  message: t.String({ minLength: 1, maxLength: 280 }),
})
```

Contoh request:

```bash
curl -X POST http://localhost:3000/api/echo \
  -H 'Content-Type: application/json' \
  -d '{"message":"Halo dari Eden Treaty!"}'
```

Response `200`:

```json
{
  "message": "Halo dari Eden Treaty!",
  "receivedAt": "2026-12-28T02:30:54.508Z"
}
```

Jika `message` kosong atau bukan string, Elysia mengembalikan `422 Unprocessable Entity` berisi detail validasi. Endpoint ini juga terdokumentasi otomatis di `/openapi`.

## Bagaimana Type-Safety Bekerja

1. **API mengekspor instance-nya sebagai tipe** — `apps/api/src/app.ts`:

   ```ts
   export type App = typeof app
   ```

2. **Package API mengekspor tipe dari source** — `apps/api/package.json`:

   ```json
   "exports": {
     ".": {
       "types": "./src/app.ts",
       "default": "./src/index.ts"
     }
   }
   ```

3. **Web bergantung pada API lewat workspace** — `apps/web/package.json`:

   ```json
   "@repo/api": "workspace:*"
   ```

   TypeScript di `apps/web` me-resolve `@repo/api` ke `apps/api/src/app.ts` melalui field `exports["."].types` di atas. `tsconfig.app.json` memperluas `tsconfig.base.json` dengan `moduleResolution: "bundler"`, `strict: true`, dan `types: ["vite/client"]`; `tsconfig.json` me-referensikan `tsconfig.app.json` dan `tsconfig.node.json`. Tidak ada `paths` manual maupun langkah generate tipe.

4. **Eden membaca tipe tersebut** — `apps/web/src/lib/eden.ts`:

   ```ts
   import { treaty } from '@elysiajs/eden'
   import type { App } from '@repo/api'

   export const client = treaty<App>('http://localhost:3000')
   ```

   Import `App` bersifat type-only, jadi kode server tidak pernah masuk ke bundle browser.

5. **Pemanggilan di `App.tsx` sepenuhnya terinferensi**:

   ```ts
   const { data, error } = await client.api.health.get()
   const { data, error } = await client.api.echo.post({ message })
   ```

   Mengirim body yang salah (misalnya `{ message: 123 }`), menghilangkan `message`, atau memanggil route yang tidak ada akan langsung ditolak TypeScript. Jika route atau schema di `apps/api/src/app.ts` diubah, editor dan `bun run typecheck` di `apps/web` akan melaporkan ketidakcocokannya.

## Catatan CORS

`apps/api/src/app.ts` memasang `@elysiajs/cors` dengan default origin `http://localhost:5173`, method `GET`, `POST`, `OPTIONS`, dan header `Content-Type`. Preflight `OPTIONS` ditangani otomatis. Frontend memanggil API secara langsung ke `http://localhost:3000` (tanpa proxy Vite), sehingga CORS inilah yang mengizinkan request dari origin Vite.
