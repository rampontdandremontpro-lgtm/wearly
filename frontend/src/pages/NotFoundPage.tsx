import { Link } from 'react-router-dom'
import { Empty } from '../components/ui/Empty'
import { Icon } from '../components/ui/Icon'
import { textLink } from '../components/ui/classes'

export function NotFoundPage() {
  return (
    <Empty
      title="Cette page est introuvable"
      caption="Elle n'existe pas ou son contenu a été supprimé."
      action={
        <Link to="/" className={textLink}>
          Retour à l'accueil <Icon name="arrow" />
        </Link>
      }
    />
  )
}
