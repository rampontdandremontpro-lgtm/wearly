import { Heading } from '../components/ui/Heading'
import { eyebrow } from '../components/ui/classes'

const roadmap: Array<[string, string]> = [
  ['Essayage 3D', 'Visualise les pièces sur ton mannequin virtuel.'],
  ['Suggestions intelligentes', 'Découvre de nouvelles associations à partir de ton dressing.'],
  ['Calendrier', 'Prépare tes tenues en fonction de ton programme.'],
  ['Météo', 'Adapte tes idées de tenues aux conditions du jour.'],
  ['Historique', 'Retrouve les looks que tu as déjà portés.'],
]

export function UpcomingPage() {
  return (
    <div>
      <Heading label="La suite" title="Bientôt disponible" intro="De nouvelles façons de profiter de ton dressing sont à l'étude." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {roadmap.map(([label, description], i) => (
          <article key={label} className="border border-beige bg-paper p-6">
            <span className={eyebrow}>0{i + 1}</span>
            <h2 className="mt-4 font-serif text-2xl">{label}</h2>
            <p className="mt-2 leading-relaxed text-muted">{description}</p>
          </article>
        ))}
      </div>
    </div>
  )
}
