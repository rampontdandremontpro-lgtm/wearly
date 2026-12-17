import { textLink } from './classes'
import { Icon } from './Icon'

export function ErrorMessage({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3 border border-wine/30 bg-paper p-6 text-center" role="alert">
      <p className="font-serif text-2xl text-wine">Une erreur est survenue</p>
      <p className="max-w-md text-muted">{message}</p>
      {retry && (
        <button type="button" className={textLink} onClick={retry}>
          <Icon name="rotate" className="size-4" /> Réessayer
        </button>
      )}
    </div>
  )
}
