import type { ApiError } from '../types'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

/** Erreur normalisée levée par le client HTTP. */
export class ApiRequestError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: Record<string, string>

  constructor(status: number, code: string, message: string, details?: Record<string, string>) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
    this.code = code
    this.details = details
  }
}

/**
 * Requête HTTP vers l'API.
 * Gère le JSON, les réponses 204 (sans corps), le format d'erreur partagé
 * `ApiError` (`{ error: { code, message, details? } }`) et les erreurs réseau.
 *
 * @param method  Méthode HTTP (GET, POST, PATCH, DELETE).
 * @param path    Chemin relatif à la base (ex. `/api/clothes`).
 * @param body    Corps optionnel, sérialisé en JSON.
 * @returns       Le corps de la réponse, typé `T`.
 * @throws        `ApiRequestError` en cas d'erreur réseau ou de statut HTTP ≥ 400.
 */
async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiRequestError(0, 'NETWORK_ERROR', 'Impossible de joindre le serveur.')
  }

  if (response.status === 204) {
    return undefined as T
  }

  const data = (await response.json().catch(() => null)) as ApiError | null

  if (!response.ok) {
    const error = data?.error
    throw new ApiRequestError(
      response.status,
      error?.code ?? 'HTTP_ERROR',
      error?.message ?? `Erreur HTTP ${response.status}`,
      error?.details,
    )
  }

  return data as T
}

export const client = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
}
