import { Modal } from './Modal'
import { primary, secondary } from './classes'
import { Icon } from './Icon'

export function ConfirmDialog({
  title,
  description,
  confirmLabel = 'Supprimer',
  onConfirm,
  onCancel,
}: {
  title: string
  description: string
  confirmLabel?: string
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <Modal title={title} close={onCancel}>
      <p className="leading-relaxed text-muted">{description}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" className={secondary} onClick={onCancel}>
          Annuler
        </button>
        <button type="button" className={primary} onClick={onConfirm}>
          <Icon name="trash" /> {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
