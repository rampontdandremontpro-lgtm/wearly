import type { ColorPresenter } from '../../types'

export function ColorDots({ values }: { values: ColorPresenter[] }) {
  return (
    <div className="flex flex-wrap gap-1.5" aria-label={`Couleurs : ${values.map((c) => c.name).join(', ')}`}>
      {values.map((c) => (
        <span key={c.id} title={c.name} className="size-3.5 rounded-full border border-black/25" style={{ backgroundColor: c.hexCode }} />
      ))}
    </div>
  )
}
