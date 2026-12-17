import { Link } from 'react-router-dom'
import { Heading } from '../components/ui/Heading'
import { Empty } from '../components/ui/Empty'
import { Icon } from '../components/ui/Icon'
import { textLink } from '../components/ui/classes'

/** État temporaire explicite pour les fonctionnalités à venir (tenues, avatar…). */
export function ComingSoonPage({ label, title, intro }: { label: string; title: string; intro: string }) {
  return (
    <div>
      <Heading label={label} title={title} intro={intro} />
      <Empty
        title="Bientôt disponible"
        caption="Cette fonctionnalité sera développée dans une prochaine étape du projet."
        action={
          <Link to="/" className={textLink}>
            Retour à l'accueil <Icon name="arrow" />
          </Link>
        }
      />
    </div>
  )
}
