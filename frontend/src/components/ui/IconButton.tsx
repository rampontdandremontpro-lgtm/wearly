import { Icon, type IconName } from './Icon'

export function IconButton({ label, icon, onClick, pressed }: { label: string; icon: IconName; onClick: () => void; pressed?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} aria-pressed={pressed} className="grid size-11 shrink-0 place-items-center rounded-full bg-paper text-wine transition-colors hover:bg-linen">
      <Icon name={icon} filled={pressed} />
    </button>
  )
}
