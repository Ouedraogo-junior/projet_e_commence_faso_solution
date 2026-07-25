// frontend/src/shared/components/EnteteMobile.tsx

import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../features/panier/CartContext'

interface Props {
  titre?: string
  afficherRetour?: boolean
}

export function EnteteMobile({ titre = 'Faso Solutions', afficherRetour = false }: Props) {
  const { nombreArticles } = useCart()
  const navigate = useNavigate()

  return (
    <header className="fixed top-0 z-50 h-16 w-full bg-surface shadow-sm">
      <div className="mx-auto flex h-full max-w-page items-center justify-between px-4">
        <div className="flex min-w-0 items-center gap-2">
          {afficherRetour && (
            <button
              onClick={() => navigate(-1)}
              className="rounded-full p-2 transition-colors hover:bg-surface-variant/50"
              aria-label="Retour"
            >
              <span className="material-symbols-outlined text-primary">arrow_back</span>
            </button>
          )}
          <img src="/logo-rond.png" alt="" className="h-9 w-9 flex-shrink-0" />
          <h1 className="truncate text-headline-sm font-bold text-primary">{titre}</h1>
        </div>
        <div className="flex flex-shrink-0 items-center gap-2">
          <Link
            to="/panier"
            className="relative rounded-full p-2 transition-colors hover:bg-surface-variant/50"
            aria-label="Voir le panier"
          >
            <span className="material-symbols-outlined text-primary">shopping_cart</span>
            {nombreArticles > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-secondary text-[10px] font-bold text-on-secondary">
                {nombreArticles > 9 ? '9+' : nombreArticles}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}