// frontend/src/features/vendeur/pages/Produits.tsx

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { listerProduits } from '../../catalogue/api'
import type { Produit } from '../../catalogue/types'
import { supprimerProduitVendeur } from '../api'
import { normalizeError } from '../../../shared/api/errors'
import { useToast } from '../../../shared/components/ToastContext'
import { LayoutVendeur } from '../components/LayoutVendeur'
import { Spinner } from '../../../shared/components/Spinner'
import { EtatErreur } from '../../../shared/components/EtatErreur'
import { formatPrix } from '../../../shared/utils/format'

export default function Produits() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [produits, setProduits] = useState<Produit[]>([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)

  async function charger() {
    setChargement(true)
    setErreur(null)
    try {
      const reponse = await listerProduits()
      setProduits(reponse.data)
    } catch (err) {
      setErreur(normalizeError(err).message)
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    charger()
  }, [])

  async function handleSupprimer(produit: Produit) {
    if (!confirm(`Supprimer "${produit.nom}" ? Cette action est irréversible.`)) return
    try {
      await supprimerProduitVendeur(produit.id)
      setProduits((prev) => prev.filter((p) => p.id !== produit.id))
      showToast('Produit supprimé.', 'success')
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    }
  }

  return (
    <LayoutVendeur titre="Produits">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-body-sm text-on-surface-variant">
          {produits.length} produit{produits.length > 1 ? 's' : ''}
        </p>
        <button
          onClick={() => navigate('/vendeur/produits/nouveau')}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-label-md text-on-primary shadow-md transition-transform active:scale-95"
        >
          <span className="material-symbols-outlined text-lg">add</span>
          Ajouter un produit
        </button>
      </div>

      {chargement && <Spinner label="Chargement des produits..." />}
      {!chargement && erreur && <EtatErreur message={erreur} onReessayer={charger} />}

      {!chargement && !erreur && produits.length === 0 && (
        <p className="py-12 text-center text-body-md text-on-surface-variant">
          Aucun produit pour le moment.
        </p>
      )}

      {!chargement && !erreur && produits.length > 0 && (
        <div className="overflow-x-auto rounded-xl bg-surface-container-lowest shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-surface-container text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
              <tr>
                <th className="px-4 py-3">Produit</th>
                <th className="px-4 py-3">Catégorie</th>
                <th className="px-4 py-3">Prix</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Supprimer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant text-body-sm">
              {produits.map((produit) => {
                const stockTotal = produit.variantes.reduce((s, v) => s + v.stock, 0)
                const prixAffiche =
                  produit.prix_min === produit.prix_max
                    ? formatPrix(produit.prix_min)
                    : `${formatPrix(produit.prix_min)} - ${formatPrix(produit.prix_max)}`

                return (
                  <tr
                    key={produit.id}
                    onClick={() => navigate(`/vendeur/produits/${produit.id}/modifier`)}
                    className="cursor-pointer transition-colors hover:bg-surface-variant/30"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-surface-container-high">
                          {produit.images?.[0]?.url ? (
                            <img
                              src={produit.images[0].url}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-outline">
                              <span className="material-symbols-outlined text-sm">image</span>
                            </div>
                          )}
                        </div>
                        <span className="font-semibold text-on-surface">{produit.nom}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-on-surface-variant">
                      {produit.categorie?.nom ?? '—'}
                    </td>
                    <td className="px-4 py-3 font-semibold text-primary">{prixAffiche}</td>
                    <td className="px-4 py-3 text-on-surface-variant">{stockTotal}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          produit.statut === 'actif'
                            ? 'bg-green-600/10 text-green-600'
                            : 'bg-outline/10 text-outline'
                        }`}
                      >
                        {produit.statut === 'actif' ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleSupprimer(produit)
                        }}
                        className="rounded-lg p-2 text-error transition-colors hover:bg-error-container/20"
                        aria-label={`Supprimer ${produit.nom}`}
                      >
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </LayoutVendeur>
  )
}