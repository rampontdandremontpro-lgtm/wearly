import { Link, NavLink } from 'react-router-dom'
import { Icon } from '../ui/Icon'
import { container, primary } from '../ui/classes'

const navigation = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/dressing', label: 'Mon dressing', end: false },
  { to: '/tenues', label: 'Mes tenues', end: false },
  { to: '/avatar', label: 'Mon avatar', end: false },
]

export function Header() {
  return (
    <header className="border-b border-beige bg-paper">
      <div className={`${container} grid grid-cols-[1fr_auto] items-center gap-x-3 lg:grid-cols-[1fr_auto_1fr] lg:gap-x-7`}>
        <Link to="/" aria-label="Wearly, accueil" className="inline-flex min-h-[70px] w-fit flex-col justify-center py-2 leading-none lg:min-h-[80px]">
          <span className="font-serif text-[36px] leading-[.98] font-semibold tracking-[-.075em] text-wine">wearly.</span>
          <span className="mt-1.5 text-sm text-muted">Your wardrobe. Your style.</span>
        </Link>

        <nav aria-label="Navigation principale" className="col-span-2 row-start-2 grid min-w-0 grid-cols-4 border-t border-beige lg:col-span-1 lg:row-start-auto lg:flex lg:gap-8 lg:border-0">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative flex min-h-12 items-center justify-center px-1 py-2 text-center text-sm leading-tight lg:min-h-[80px] lg:px-0 ${
                  isActive
                    ? 'font-semibold text-wine after:absolute after:right-1 after:bottom-0 after:left-1 after:h-[2px] after:bg-wine lg:after:inset-x-0'
                    : 'font-medium text-muted hover:text-wine'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="col-start-2 row-start-1 flex items-center justify-end gap-2 sm:gap-3 lg:col-start-3">
          <Link to="/dressing/nouveau" aria-label="Ajout rapide d'une pièce" className={`${primary} gap-2 px-3 sm:px-4`}>
            <Icon name="plus" className="size-[18px]" />
            <span className="hidden sm:inline">Ajout rapide</span>
          </Link>
        </div>
      </div>
    </header>
  )
}
