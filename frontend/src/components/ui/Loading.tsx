export function Loading({ label = 'Chargement…' }: { label?: string }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-muted" role="status" aria-live="polite">
      <span className="size-6 animate-spin rounded-full border-2 border-beige border-t-wine" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}
