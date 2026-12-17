import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Icon } from './Icon'
import { IconButton } from './IconButton'
import { ToastContext } from './toastContext'

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ text: string } | null>(null)
  const notify = useCallback((text: string) => setToast({ text }), [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 4000)
    return () => window.clearTimeout(timer)
  }, [toast])

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 left-4 z-40 sm:left-auto" role="status" aria-live="polite">
        {toast && (
          <div className="pointer-events-auto flex items-center gap-3 border border-beige bg-paper p-2 pl-4 text-wine shadow-lg">
            <Icon name="check" />
            <span>{toast.text}</span>
            <IconButton label="Fermer la notification" icon="close" onClick={() => setToast(null)} />
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}
