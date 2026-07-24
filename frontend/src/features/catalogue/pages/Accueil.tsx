// frontend/src/features/catalogue/pages/Accueil.tsx

import { useEffect, useState } from 'react'
import { listerProduits, listerCategories } from '../api'
import type { Produit, Categorie } from '../types'
import { normalizeError } from '../../../shared/api/errors'
import { EnteteMobile } from '../../../shared/components/EnteteMobile'
import { NavBasse } from '../../../shared/components/NavBasse'
import { BoutonWhatsAppFlottant } from '../../../shared/components/BoutonWhatsAppFlottant'
import { Spinner } from '../../../shared/components/Spinner'
import { EtatErreur } from '../../../shared/components/EtatErreur'
import { CategorieItem } from '../components/CategorieItem'
import { ProduitCard } from '../components/ProduitCard'

export default function Accueil() {
  const [produits, setProduits] = useState<Produit[]>([])
  const [categories, setCategories] = useState<Categorie[]>([])
  const [categorieActive, setCategorieActive] = useState<number | null>(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    // Permet au lien "Catégories" de la nav basse de faire défiler jusqu'à
    // cette section, même quand on est déjà sur l'accueil.
    if (window.location.hash === '#categories') {
      document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [categories])

  async function charger() {
    setChargement(true)
    setErreur(null)
    try {
      const [reponseProduits, reponseCategories] = await Promise.all([
        listerProduits({
          statut: 'actif',
          categorie_id: categorieActive ?? undefined,
        }),
        categories.length === 0 ? listerCategories() : Promise.resolve(categories),
      ])
      setProduits(reponseProduits.data)
      setCategories(reponseCategories)
    } catch (err) {
      setErreur(normalizeError(err).message)
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    charger()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categorieActive])

  return (
    <div className="min-h-screen bg-background pt-20 pb-[calc(var(--hauteur-nav-basse)+1.5rem)]">
      <EnteteMobile />

      <div className="mx-auto max-w-page">
        {/* Bannière d'accueil */}
        <section className="mb-6 px-4">
          <div className="terracotta-gradient relative flex h-36 w-full flex-col items-center justify-center overflow-hidden rounded-2xl px-6 text-center shadow-lg md:h-48 md:px-12">
            <p className="mb-1 text-label-sm uppercase tracking-wider text-secondary-fixed">
              Bienvenue
            </p>
            <h2 className="text-headline-sm font-bold leading-tight text-on-primary md:text-headline-md">
              Le meilleur du Faso,<br className="md:hidden" /> livré chez vous
            </h2>
          </div>
        </section>

        {/* Catégories */}
        {categories.length > 0 && (
          <section id="categories" className="mb-6 scroll-mt-20">
            <div className="mb-4 flex items-center justify-between px-4">
              <h3 className="text-headline-sm text-on-surface">Catégories</h3>
              {categorieActive && (
                <button
                  onClick={() => setCategorieActive(null)}
                  className="text-label-md text-primary"
                >
                  Tout voir
                </button>
              )}
            </div>
            <div className="hide-scrollbar flex gap-4 overflow-x-auto px-4 pb-2">
              {categories.map((categorie) => (
                <CategorieItem
                  key={categorie.id}
                  categorie={categorie}
                  active={categorieActive === categorie.id}
                  onClick={() =>
                    setCategorieActive((actuel) => (actuel === categorie.id ? null : categorie.id))
                  }
                />
              ))}
            </div>
          </section>
        )}

        {/* Grille de produits */}
        <section className="px-4">
          <h3 className="mb-4 text-headline-sm text-on-surface">Produits</h3>

          {chargement && <Spinner label="Chargement du catalogue..." />}

          {!chargement && erreur && <EtatErreur message={erreur} onReessayer={charger} />}

          {!chargement && !erreur && produits.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-12 text-center text-on-surface-variant">
              <span className="material-symbols-outlined text-4xl">inventory_2</span>
              <p className="text-body-md">Aucun produit disponible pour le moment.</p>
            </div>
          )}

          {!chargement && !erreur && produits.length > 0 && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {produits.map((produit) => (
                <ProduitCard key={produit.id} produit={produit} />
              ))}
            </div>
          )}
        </section>
      </div>

      <BoutonWhatsAppFlottant />
      <NavBasse />
    </div>
  )
}