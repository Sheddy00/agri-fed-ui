import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="py-20 text-center">
      <p className="text-brand font-mono text-5xl font-bold">404</p>
      <p className="mt-3 text-muted">Cette page n'existe pas.</p>
      <Link to="/" className="mt-6 inline-block text-sm text-primary hover:underline">
        Retour au tableau de bord
      </Link>
    </div>
  )
}
