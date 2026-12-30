import { app } from './app'

const port = Number(process.env.PORT ?? 3000)
const hostname = process.env.HOST ?? 'localhost'

app.listen({ port, hostname })

console.log(`Elysia API berjalan di http://${hostname}:${port}`)
console.log(`Dokumentasi OpenAPI tersedia di http://${hostname}:${port}/openapi`)

export type { App } from './app'
