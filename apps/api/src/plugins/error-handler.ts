import { Elysia, ValidationError } from 'elysia'

/**
 * Format error standar untuk seluruh API:
 *
 * ```json
 * { "success": false, "error": { "code": "...", "message": "...", "details": ... } }
 * ```
 */
export type ApiErrorBody = {
  success: false
  error: {
    code: string
    message: string
    details?: unknown
  }
}

const isProduction = () => process.env.NODE_ENV === 'production'

function errorBody(
  code: string,
  message: string,
  details?: unknown,
): ApiErrorBody {
  return details === undefined
    ? { success: false, error: { code, message } }
    : { success: false, error: { code, message, details } }
}

/**
 * Ringkas error validasi TypeBox menjadi daftar kecil berisi
 * `path` + `message`, tanpa dump instance error / schema internal.
 *
 * `error.all` adalah daftar `ValueError` hasil validasi. Kami hanya
 * mengambil dua field itu dan membatasi jumlahnya agar response tetap ramping.
 */
function summarizeValidationError(error: Readonly<ValidationError>) {
  const all = Array.isArray(error.all) ? error.all : []

  return all.slice(0, 10).map((valueError) => ({
    path: (valueError as { path?: string }).path ?? '',
    message:
      (valueError as { message?: string }).message ??
      'Nilai tidak valid.',
  }))
}

/**
 * Global error handler.
 *
 * Dibuat sebagai plugin terpisah dengan `as: 'global'` agar handler ini
 * berlaku untuk semua route — termasuk route yang didaftarkan setelah plugin
 * ini di-`.use()` di app utama. Urutan pendaftaran tetap penting: plugin ini
 * harus di-`.use()` sebelum route lain.
 *
 * Catatan: response yang dibuat lewat `status(...)` di handler/macro
 * (mis. 401 dari macro `isAuth`) bukan exception, jadi tidak melewati
 * handler ini — formatnya dipertahankan apa adanya.
 */
export const errorHandler = new Elysia({ name: 'error-handler' }).onError(
  { as: 'global' },
  ({ code, error, set }) => {
    switch (code) {
      case 'VALIDATION': {
        set.status = 422
        return errorBody(
          'VALIDATION',
          'Data tidak valid.',
          summarizeValidationError(error),
        )
      }

      case 'NOT_FOUND': {
        set.status = 404
        return errorBody('NOT_FOUND', 'Endpoint tidak ditemukan')
      }

      case 'PARSE': {
        set.status = 400
        return errorBody('PARSE', 'Body request tidak dapat diparsing.')
      }

      case 'INVALID_COOKIE_SIGNATURE': {
        set.status = 400
        return errorBody(
          'INVALID_COOKIE_SIGNATURE',
          'Cookie tidak valid.',
        )
      }

      case 'INVALID_FILE_TYPE': {
        set.status = 400
        return errorBody('INVALID_FILE_TYPE', 'Tipe file tidak didukung.')
      }

      default: {
        // Error tak terduga (termasuk code numerik dari `status(...)` yang
        // dilempar sebagai exception): selalu log detail ke console server
        // (termasuk stack trace), tapi jangan bocorkan detail internal ke
        // client — di production cukup pesan generik. Di development pesan
        // asli error ditampilkan agar debugging lebih cepat; stack trace
        // tetap tidak dikirim sebagai body response.
        console.error('[api] Unhandled error:', error)

        set.status = 500
        return errorBody(
          'INTERNAL_SERVER_ERROR',
          isProduction()
            ? 'Terjadi kesalahan pada server.'
            : error instanceof Error
              ? error.message
              : 'Terjadi kesalahan pada server.',
        )
      }
    }
  },
)
