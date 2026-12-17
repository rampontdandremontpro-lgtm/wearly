import { Link } from 'react-router-dom'
import { useClothes } from '../hooks/useClothes'
import { useReferences } from '../hooks/referencesContext'
import { GarmentCard } from '../components/dressing/GarmentCard'
import { Empty } from '../components/ui/Empty'
import { Loading } from '../components/ui/Loading'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Photo } from '../components/ui/Photo'
import { Icon } from '../components/ui/Icon'
import { eyebrow, primary, textLink } from '../components/ui/classes'

export function HomePage() {
  const { clothes, loading, error } = useClothes()
  const { categories, brands } = useReferences()

  const categoryName = (id: number) => categories.find((c) => c.id === id)?.name ?? 'Pièce'
  const brandName = (id: number | null) => (id == null ? undefined : brands.find((b) => b.id === id)?.name)

  return (
    <div className="space-y-10 sm:space-y-12">
      <section className="grid overflow-hidden border border-beige bg-linen md:grid-cols-[44%_56%]">
        <div className="flex flex-col items-start justify-center px-6 py-10 sm:px-10 lg:py-12 xl:px-[54px]">
          <p className={`${eyebrow} flex items-center gap-3`}>
            <span aria-hidden="true" className="h-px w-7 bg-wine" /> Le dressing éditorial
          </p>
          <h1 className="mt-6 font-serif text-[clamp(2.6rem,5vw,4.5rem)] leading-[1.04] tracking-[-.05em]">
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

      <section aria-label="Dernières pièces du dressing">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <div>
            <p className={eyebrow}>01 / Le dressing</p>
            <h2 className="mt-1 font-serif text-[34px] leading-tight sm:text-[39px]">Dernières pièces</h2>
          </div>
          <Link to="/dressing" className={textLink}>
            Voir tout le dressing <Icon name="arrow" className="size-4" />
          </Link>
        </div>

        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : clothes.length ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {clothes.slice(0, 4).map((item) => (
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
    </div>
  )
}
