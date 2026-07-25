// frontend/src/features/vendeur/components/LayoutVendeur.tsx

import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'

const LIENS_NAV = [
  { href: '/vendeur/tableau-de-bord', icone: 'dashboard', label: 'Tableau de bord' },
  { href: '/vendeur/produits', icone: 'inventory_2', label: 'Produits' },
  { href: '/vendeur/commandes', icone: 'receipt_long', label: 'Commandes' },
  { href: '/vendeur/rapports', icone: 'bar_chart', label: 'Rapports' },
  { href: '/vendeur/parametres', icone: 'settings', label: 'Paramètres' },
]

export function LayoutVendeur({ children, titre }: { children: ReactNode; titre: string }) {
  const { pathname } = useLocation()
  const { vendeur, deconnecter } = useAuth()

  return (
    <div className="min-h-screen bg-background">
      {/* Barre latérale — desktop uniquement */}
      <aside className="fixed left-0 top-0 hidden h-screen w-[280px] flex-col border-r border-outline-variant bg-surface-container-low pt-6 md:flex">
        <div className="mb-8 flex items-center gap-3 px-4">
          <img src="/logo-rond.png" alt="" className="h-10 w-10 flex-shrink-0" />
          <div className="min-w-0">
            <h2 className="truncate text-headline-sm text-primary">Gestion Boutique</h2>
            <p className="truncate text-label-sm text-on-surface-variant">{vendeur?.name}</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-2">
          {LIENS_NAV.map((lien) => {
            const actif = pathname === lien.href
            return (
              <Link
                key={lien.href}
                to={lien.href}
                className={`flex items-center gap-4 rounded-lg px-4 py-3 transition-colors ${
                  actif
                    ? 'bg-primary text-on-primary shadow-md'
                    : 'text-on-surface-variant hover:bg-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined">{lien.icone}</span>
                <span className="text-body-md">{lien.label}</span>
              </Link>
            )
          })}
        </nav>
        <div className="border-t border-outline-variant p-4">
          <button
            onClick={() => deconnecter()}
            className="flex w-full items-center gap-4 rounded-lg p-3 text-error transition-colors hover:bg-error-container/20"
          >
            <span className="material-symbols-outlined">logout</span>
            <span className="text-label-md">Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* En-tête */}
      <header className="fixed left-0 right-0 top-0 z-30 flex h-16 items-center justify-between bg-surface px-4 shadow-sm md:left-[280px] md:px-6">
        <h1 className="text-headline-sm font-bold text-primary">{titre}</h1>

        <Link
          to="/vendeur/parametres"
          className="flex items-center gap-2 rounded-full py-1 pl-2 pr-1 transition-colors hover:bg-surface-variant/50"
        >
          <div className="hidden text-right sm:block">
            <p className="text-label-md font-semibold leading-tight text-on-surface">
              {vendeur?.name}
            </p>
            <p className="text-label-sm leading-tight text-on-surface-variant">@{vendeur?.pseudo}</p>
          </div>
          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-primary-container/20 text-label-md font-bold text-primary">
            {vendeur?.name?.charAt(0).toUpperCase() ?? '?'}
          </div>
        </Link>
      </header>

      {/* Nav basse — mobile uniquement */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-outline-variant bg-surface px-2 pt-2 md:hidden"
        style={{ paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))' }}
      >
        {LIENS_NAV.map((lien) => {
          const actif = pathname === lien.href
          return (
            <Link
              key={lien.href}
              to={lien.href}
              className={`flex flex-col items-center rounded-xl px-2 py-1 ${
                actif ? 'bg-primary-container/20 text-primary' : 'text-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">{lien.icone}</span>
              <span className="text-[10px]">{lien.label}</span>
            </Link>
          )
        })}
        <button
          onClick={() => deconnecter()}
          className="flex flex-col items-center rounded-xl px-2 py-1 text-error"
          aria-label="Déconnexion"
        >
          <span className="material-symbols-outlined">logout</span>
        </button>
      </nav>

      <main className="px-4 pb-[calc(var(--hauteur-nav-basse)+1.5rem)] pt-20 md:ml-[280px] md:px-6 md:pb-8">
        {children}
      </main>
    </div>
  )
}