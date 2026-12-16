import { useEffect, useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import type { ApiError } from './types'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

type HealthStatus = 'loading' | 'ok' | 'error'

type HealthSuccess = { status: string; message: string }

/** Page d'accueil : affiche l'état de la connexion API/MySQL (diagnostic). */
function Home() {
  const [status, setStatus] = useState<HealthStatus>('loading')
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch(`${API_URL}/api/health`)
      .then(async (res) => {
        const data = (await res.json()) as HealthSuccess | ApiError
        if (!res.ok) {
          const errorBody = data as ApiError
          throw new Error(errorBody?.error?.message ?? `HTTP ${res.status}`)
        }
        setStatus('ok')
        setMessage((data as HealthSuccess).message ?? 'API OK')
      })
      .catch((err: unknown) => {
        setStatus('error')
        setMessage(err instanceof Error ? err.message : String(err))
      })
  }, [])

  return (
    <div className="max-w-2xl mx-auto p-8 text-center">
      <h1 className="text-3xl font-bold mb-2">Wearly</h1>
      <p className="text-gray-600 mb-6">Votre dressing virtuel</p>

      <div className="border rounded-lg p-4 inline-block">
        <span className="font-medium">État du backend :</span>{' '}
        {status === 'loading' && <span className="text-gray-500">vérification…</span>}
        {status === 'ok' && <span className="text-green-600">connecté ✓</span>}
        {status === 'error' && <span className="text-red-600">erreur ✗</span>}
        {message && <p className="text-sm text-gray-500 mt-1">{message}</p>}
      </div>
    </div>
  )
}

/** Page temporaire : sert uniquement à valider le routage. */
function Placeholder({ title }: { title: string }) {
  return (
    <div className="max-w-2xl mx-auto p-8 text-center">
      <h1 className="text-2xl font-bold mb-2">{title}</h1>
      <p className="text-gray-500">Page à venir (développée dans une étape ultérieure).</p>
    </div>
  )
}

const NAV_ITEMS = [
  { to: '/', label: 'Accueil' },
  { to: '/dressing', label: 'Dressing' },
  { to: '/tenues', label: 'Tenues' },
]

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-white border-b">
        <nav className="max-w-4xl mx-auto flex gap-4 p-4">
          {NAV_ITEMS.map((item) => (
            <Link key={item.to} to={item.to} className="hover:underline">
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dressing" element={<Placeholder title="Dressing" />} />
          <Route path="/tenues" element={<Placeholder title="Tenues" />} />
        </Routes>
      </main>
    </div>
  )
}
