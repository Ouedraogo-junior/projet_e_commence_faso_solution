// frontend/src/shared/components/NavBasse.tsx

import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../../features/panier/CartContext'

const LIENS = [
  { href: '/', icone: 'home', label: 'Accueil' },
  { href: '/#categories', icone: 'category', label: 'Catégories' },
  { href: '/panier', icone: 'shopping_cart', label: 'Panier' },
]

export function NavBasse() {
  const { pathname } = useLocation()
  const { nombreArticles } = useCart()

  return (
    <nav
      className="fixed bottom-0 z-50 w-full bg-surface pt-2 shadow-[0_-4px_20px_rgba(31,41,55,0.08)]"
      style={{ paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <div className="mx-auto flex max-w-page items-center justify-around px-4">
        {LIENS.map((lien) => {
          const actif = lien.href === '/' ? pathname === '/' : pathname.startsWith(lien.href)
          return (
            <Link
              key={lien.href}
              to={lien.href}
              className={`relative flex flex-col items-center justify-center rounded-xl px-3 py-1 transition-transform active:scale-90 ${
                actif ? 'bg-primary-container/20 text-primary' : 'text-on-surface-variant'
              }`}
            >
              <span
                className="material-symbols-outlined"
                style={actif ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                {lien.icone}
              </span>
              <span className="text-label-sm">{lien.label}</span>
              {lien.icone === 'shopping_cart' && nombreArticles > 0 && (
                <span className="absolute right-1 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-secondary text-[10px] font-bold text-on-secondary">
                  {nombreArticles > 9 ? '9+' : nombreArticles}
                </span>
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}