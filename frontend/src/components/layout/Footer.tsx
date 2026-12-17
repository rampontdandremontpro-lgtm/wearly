import { Link } from 'react-router-dom'
import { Icon } from '../ui/Icon'
import { container, textLink } from '../ui/classes'

export function Footer() {
  return (
    <footer className="border-t border-beige bg-linen">
      <div className={`${container} flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-5`}>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <Link to="/" className="inline-flex min-h-11 items-center font-serif text-3xl font-semibold tracking-[-.07em] text-wine">
            wearly.
          </Link>
          <p className="text-muted">Your wardrobe. Your style.</p>
        </div>
        <Link to="/bientot" className={textLink}>
          <Icon name="spark" className="size-4" /> Bientôt disponible <Icon name="arrow" className="size-4" />
        </Link>
      </div>
    </footer>
  )
}
