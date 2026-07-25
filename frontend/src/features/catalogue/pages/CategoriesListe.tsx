// frontend/src/features/catalogue/pages/CategoriesListe.tsx

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { listerCategories } from '../api'
import type { Categorie } from '../types'
import { normalizeError } from '../../../shared/api/errors'
import { EnteteMobile } from '../../../shared/components/EnteteMobile'
import { NavBasse } from '../../../shared/components/NavBasse'
import { Spinner } from '../../../shared/components/Spinner'
import { EtatErreur } from '../../../shared/components/EtatErreur'

export default function CategoriesListe() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState<Categorie[]>([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)

  async function charger() {
    setChargement(true)
    setErreur(null)
    try {
      setCategories(await listerCategories())
    } catch (err) {
      setErreur(normalizeError(err).message)
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    charger()
  }, [])

  return (
    <div className="min-h-screen bg-background pb-[calc(var(--hauteur-nav-basse)+1.5rem)] pt-20">
      <EnteteMobile titre="Catégories" afficherRetour />

      <div className="mx-auto max-w-page px-4">
        {chargement && <Spinner label="Chargement des catégories..." />}
        {!chargement && erreur && <EtatErreur message={erreur} onReessayer={charger} />}

        {!chargement && !erreur && categories.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-16 text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-4xl">category</span>
            <p className="text-body-md">Aucune catégorie pour le moment.</p>
          </div>
        )}

        {!chargement && !erreur && categories.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {categories.map((categorie) => (
              <button
                key={categorie.id}
                onClick={() => navigate(`/?categorie=${categorie.id}`)}
                className="flex flex-col items-center gap-3 rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-6 shadow-[0_4px_20px_rgba(31,41,55,0.06)] transition-transform active:scale-95"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-container/10 text-primary">
                  <span className="material-symbols-outlined text-3xl">category</span>
                </div>
                <span className="text-label-md text-on-surface">{categorie.nom}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <NavBasse />
    </div>
  )
}