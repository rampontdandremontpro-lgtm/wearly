import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { OutfitPresenter } from '../types'
import { useOutfits } from '../hooks/useOutfits'
import { useToast } from '../components/ui/toastContext'
import { deleteOutfit } from '../api/outfits.api'
import { OutfitCard } from '../components/outfits/OutfitCard'
import { Heading } from '../components/ui/Heading'
import { Empty } from '../components/ui/Empty'
import { Loading } from '../components/ui/Loading'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { Icon } from '../components/ui/Icon'
import { primary, textLink } from '../components/ui/classes'

export function OutfitsPage() {
  const { notify } = useToast()
  const { outfits, loading, error, reload } = useOutfits()
  const [confirm, setConfirm] = useState<OutfitPresenter | null>(null)

  async function confirmDelete() {
    if (!confirm) return
    const item = confirm
    setConfirm(null)
    try {
      await deleteOutfit(item.id)
      notify('Tenue supprimée.')
      reload()
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Erreur inconnue')
    }
  }

  return (
    <div>
      <Heading
        label="Le lookbook"
        title="Mes tenues"
        intro="Réunis tes associations préférées dans ton lookbook personnel."
        action={
          <Link to="/tenues/nouvelle" className={primary}>
            <Icon name="plus" /> Créer une tenue
          </Link>
        }
      />

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} retry={reload} />
      ) : outfits.length ? (
        <div className="grid gap-5 sm:grid-cols-2">
          {outfits.map((outfit) => (
            <OutfitCard key={outfit.id} outfit={outfit} onRemove={() => setConfirm(outfit)} />
          ))}
        </div>
      ) : (
        <Empty
          title="Aucune tenue pour le moment"
          caption="Puise dans ton dressing pour composer ta première tenue."
          action={
            <Link to="/tenues/nouvelle" className={textLink}>
              Ouvrir l'atelier <Icon name="arrow" />
            </Link>
          }
        />
      )}

      {confirm && (
        <ConfirmDialog
          title="Supprimer cette tenue ?"
          description={`« ${confirm.name} » sera retirée de ton lookbook. Les pièces resteront dans ton dressing.`}
          onCancel={() => setConfirm(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  )
}
