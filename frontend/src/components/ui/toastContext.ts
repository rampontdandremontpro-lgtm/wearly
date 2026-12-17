import { createContext, useContext } from 'react'

export interface ToastContextValue {
  notify: (text: string) => void
}

export const ToastContext = createContext<ToastContextValue>({ notify: () => {} })

/** Accède à la fonction de notification globale. */
export function useToast(): ToastContextValue {
  return useContext(ToastContext)
}
