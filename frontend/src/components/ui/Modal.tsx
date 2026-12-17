import { useEffect, useRef, type ReactNode } from 'react'
import { IconButton } from './IconButton'

export function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md border border-beige bg-paper p-5 text-ink shadow-xl backdrop:bg-black/40 sm:p-7"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="dialog-title" className="font-serif text-3xl">{title}</h2>
        <IconButton label="Fermer" icon="close" onClick={close} />
      </div>
      {children}
    </dialog>
  )
}
