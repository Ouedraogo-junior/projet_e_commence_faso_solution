// frontend/src/shared/components/PageIntrouvable.tsx

import { Link } from 'react-router-dom'

export function PageIntrouvable() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <span className="material-symbols-outlined text-5xl text-outline">search_off</span>
      <h1 className="text-headline-sm text-on-surface">Page introuvable</h1>
      <p className="text-body-md text-on-surface-variant">
        Cette page n'existe pas encore ou plus.
      </p>
      <Link
        to="/"
        className="mt-2 h-12 rounded-xl bg-primary px-6 py-3 font-semibold text-on-primary"
      >
        Retour à l'accueil
      </Link>
    </div>
  )
}