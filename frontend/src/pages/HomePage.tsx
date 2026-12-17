import { Link } from 'react-router-dom'
import type { ClothingPresenter, OutfitPresenter } from '../types'
import { useClothes } from '../hooks/useClothes'
import { useOutfits } from '../hooks/useOutfits'
import { useReferences } from '../hooks/referencesContext'
import { GarmentCard } from '../components/dressing/GarmentCard'
import { OutfitCard } from '../components/outfits/OutfitCard'
import { Empty } from '../components/ui/Empty'
import { Loading } from '../components/ui/Loading'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Photo } from '../components/ui/Photo'
import { Icon, type IconName } from '../components/ui/Icon'
import { eyebrow, primary, textLink } from '../components/ui/classes'

const RECENT_CLOTHES_COUNT = 4
const RECENT_OUTFITS_COUNT = 3

/**
 * Retourne les vêtements les plus récents.
 * La table `clothes` n'a pas de `created_at` : le tri par `id` décroissant sert
 * d'approximation de l'ordre d'ajout (limite temporaire, documentée dans `docs/FRONTEND.md`).
 */
function recentClothes(clothes: ClothingPresenter[]): ClothingPresenter[] {
  return [...clothes].sort((a, b) => b.id - a.id).slice(0, RECENT_CLOTHES_COUNT)
}

/**
 * Retourne les tenues les plus récentes, triées par `createdAt` décroissant
 * puis par `id` décroissant en cas d'égalité.
 */
function recentOutfits(outfits: OutfitPresenter[]): OutfitPresenter[] {
  return [...outfits]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id)
    .slice(0, RECENT_OUTFITS_COUNT)
}

function SectionTitle({ label, title, to, link }: { label: string; title: string; to: string; link: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
      <div>
        <p className={eyebrow}>{label}</p>
        <h2 className="mt-1 font-serif text-[34px] leading-tight sm:text-[39px]">{title}</h2>
      </div>
      <Link to={to} className={textLink}>
        {link} <Icon name="arrow" className="size-4" />
      </Link>
    </div>
  )
}

export function HomePage() {
  const { clothes, loading: clothesLoading, error: clothesError, reload: reloadClothes } = useClothes()
  const { outfits, loading: outfitsLoading, error: outfitsError, reload: reloadOutfits } = useOutfits()
  const { categories, brands } = useReferences()

  const categoryName = (id: number) => categories.find((c) => c.id === id)?.name ?? 'Pièce'
  const brandName = (id: number | null) => (id == null ? undefined : brands.find((b) => b.id === id)?.name)

  // `null` = indisponible (chargement ou erreur) : on n'affiche pas de faux zéro.
  const clothesCount = clothesLoading || clothesError ? null : clothes.length
  const favoritesCount = clothesLoading || clothesError ? null : clothes.filter((c) => c.isFavorite).length
  const outfitsCount = outfitsLoading || outfitsError ? null : outfits.length

  const stats: { label: string; icon: IconName; to: string; value: number | null }[] = [
    { label: 'Pièces dans ton dressing', icon: 'hanger', to: '/dressing', value: clothesCount },
    { label: 'Tenues composées', icon: 'layers', to: '/tenues', value: outfitsCount },
    { label: 'Pièces favorites', icon: 'heart', to: '/dressing/favoris', value: favoritesCount },
  ]

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Hero */}
      <section className="grid overflow-hidden border border-beige bg-linen md:grid-cols-[44%_56%]">
        <div className="flex flex-col items-start justify-center px-6 py-10 sm:px-10 lg:py-12 xl:px-[54px]">
          <p className={`${eyebrow} flex items-center gap-3`}>
            <span aria-hidden="true" className="h-px w-7 bg-wine" /> Le dressing éditorial
          </p>
          <p className="mt-6 font-serif text-[23px] italic text-wine sm:text-[25px]">Bonjour.</p>
          <h1 className="mt-2 font-serif text-[clamp(2.6rem,5vw,4.5rem)] leading-[1.04] tracking-[-.05em]">
            Redécouvre
            <br className="hidden md:block" /> ton dressing<span className="text-wine">.</span>
          </h1>
          <p className="mt-5 max-w-[340px] text-[15px] leading-[1.75] text-muted">
            Organise tes pièces, imagine de nouvelles tenues et retrouve le plaisir de t'habiller.
          </p>
          <Link to="/dressing" className={`${primary} mt-6`}>
            Explorer mon dressing <Icon name="arrow" className="size-[18px]" />
          </Link>
        </div>
        <div className="relative min-h-[270px] bg-beige md:min-h-[420px]">
          <div className="absolute inset-0">
            <Photo src="/images/editorial.webp" alt="Portrait de mode, devant une façade parisienne" className="object-[center_34%]" eager />
          </div>
          <span className="absolute right-4 bottom-4 bg-cream px-3 py-2 text-xs font-semibold uppercase tracking-[.16em] text-ink sm:right-5 sm:bottom-5">
            L'éditorial Wearly · 01
          </span>
        </div>
      </section>

      {/* Statistiques */}
      <section aria-label="Ton dressing en chiffres" className="mt-6! grid border border-beige bg-paper sm:grid-cols-3">
        {stats.map((s) => (
          <Link
            key={s.label}
            to={s.to}
            className="flex items-center gap-3 border-b border-beige px-5 py-3 last:border-b-0 hover:bg-linen sm:justify-center sm:gap-4 sm:border-b-0 sm:border-r sm:px-3 sm:py-[17px] sm:last:border-r-0"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-linen text-wine">
              <Icon name={s.icon} className="size-[22px]" />
            </span>
            <span className="font-serif text-[32px] leading-none text-wine">{s.value === null ? '—' : s.value}</span>
            <span className="text-sm leading-tight text-muted">{s.label}</span>
          </Link>
        ))}
      </section>

      {/* Dernières pièces */}
      <section>
        <SectionTitle label="01 / Le dressing" title="Dernières pièces" to="/dressing" link="Voir tout le dressing" />
        {clothesLoading ? (
          <Loading />
        ) : clothesError ? (
          <ErrorMessage message={clothesError} retry={reloadClothes} />
        ) : clothes.length ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {recentClothes(clothes).map((item) => (
              <GarmentCard key={item.id} item={item} categoryName={categoryName(item.categoryId)} brandName={brandName(item.brandId)} />
            ))}
          </div>
        ) : (
          <Empty
            title="Un dressing à inventer"
            caption="Ajoute une première pièce à ta collection."
            action={
              <Link to="/dressing/nouveau" className={textLink}>
                Ajouter une pièce <Icon name="plus" />
              </Link>
            }
          />
        )}
      </section>

      {/* Dernières tenues */}
      <section>
        <SectionTitle label="02 / Le lookbook" title="Dernières tenues" to="/tenues" link="Voir toutes les tenues" />
        {outfitsLoading ? (
          <Loading />
        ) : outfitsError ? (
          <ErrorMessage message={outfitsError} retry={reloadOutfits} />
        ) : outfits.length ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {recentOutfits(outfits).map((outfit) => (
              <OutfitCard key={outfit.id} outfit={outfit} />
            ))}
          </div>
        ) : (
          <Empty
            title="Ton lookbook commence ici"
            caption="Associe tes pièces pour créer un premier look."
            action={
              <Link to="/tenues/nouvelle" className={textLink}>
                Composer une tenue <Icon name="arrow" />
              </Link>
            }
          />
        )}
      </section>
    </div>
  )
}
