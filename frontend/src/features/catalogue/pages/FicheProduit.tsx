// frontend/src/features/catalogue/pages/FicheProduit.tsx

import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { obtenirProduit } from '../api'
import type { Produit, ValeurAttribut } from '../types'
import { normalizeError } from '../../../shared/api/errors'
import { EnteteMobile } from '../../../shared/components/EnteteMobile'
import { NavBasse } from '../../../shared/components/NavBasse'
import { BoutonWhatsAppFlottant } from '../../../shared/components/BoutonWhatsAppFlottant'
import { Spinner } from '../../../shared/components/Spinner'
import { EtatErreur } from '../../../shared/components/EtatErreur'
import { GalerieImages } from '../components/GalerieImages'
import { SelecteurAttribut } from '../components/SelecteurAttribut'
import { useCart } from '../../panier/CartContext'
import { useToast } from '../../../shared/components/ToastContext'
import { formatPrix } from '../../../shared/utils/format'

export default function FicheProduit() {
  const { id } = useParams<{ id: string }>()
  const { ajouter } = useCart()
  const { showToast } = useToast()

  const [produit, setProduit] = useState<Produit | null>(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)
  const [selections, setSelections] = useState<Record<number, number>>({})
  const [quantite, setQuantite] = useState(1)

  async function charger() {
    if (!id) return
    setChargement(true)
    setErreur(null)
    try {
      const data = await obtenirProduit(Number(id))
      setProduit(data)
    } catch (err) {
      setErreur(normalizeError(err).message)
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    setSelections({})
    setQuantite(1)
    charger()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  // Regroupe les valeurs d'attributs disponibles sur ce produit, par attribut
  // (ex: Couleur -> [Rouge, Bleu], Taille -> [S, M, L]).
  const attributsDisponibles = useMemo(() => {
    if (!produit) return []
    const parAttribut = new Map<number, { id: number; nom: string; valeurs: ValeurAttribut[] }>()
    for (const variante of produit.variantes) {
      for (const valeur of variante.valeurs_attributs) {
        if (!parAttribut.has(valeur.attribut_id)) {
          parAttribut.set(valeur.attribut_id, { id: valeur.attribut_id, nom: '', valeurs: [] })
        }
        const groupe = parAttribut.get(valeur.attribut_id)!
        if (!groupe.valeurs.some((v) => v.id === valeur.id)) {
          groupe.valeurs.push(valeur)
        }
      }
    }
    return Array.from(parAttribut.values())
  }, [produit])

  // Trouve la variante qui correspond exactement à la combinaison choisie.
  const varianteSelectionnee = useMemo(() => {
    if (!produit) return undefined
    if (attributsDisponibles.length === 0) return produit.variantes[0]

    const tousSelectionnes = attributsDisponibles.every((a) => selections[a.id] !== undefined)
    if (!tousSelectionnes) return undefined

    return produit.variantes.find((variante) => {
      const idsVariante = variante.valeurs_attributs.map((v) => v.id)
      return Object.values(selections).every((valeurId) => idsVariante.includes(valeurId))
    })
  }, [produit, attributsDisponibles, selections])

  function choisirValeur(attributId: number, valeurId: number) {
    setSelections((prev) => ({ ...prev, [attributId]: valeurId }))
    setQuantite(1)
  }

  function handleAjouter() {
    if (!produit || !varianteSelectionnee) return
    const disponible = varianteSelectionnee.stock_disponible ?? 0
    if (disponible <= 0) {
      showToast('Ce produit est en rupture de stock.', 'error')
      return
    }
    ajouter(
      {
        varianteId: varianteSelectionnee.id,
        produitId: produit.id,
        libelle: varianteSelectionnee.libelle ?? produit.nom,
        prix: parseFloat(varianteSelectionnee.prix),
        stockDisponible: disponible,
        image: produit.images?.[0]?.url,
      },
      quantite,
    )
    showToast('Ajouté au panier', 'success')
  }

  if (chargement) {
    return (
      <div className="min-h-screen bg-background pt-20">
        <EnteteMobile afficherRetour />
        <Spinner label="Chargement du produit..." />
      </div>
    )
  }

  if (erreur || !produit) {
    return (
      <div className="min-h-screen bg-background pt-20">
        <EnteteMobile afficherRetour />
        <EtatErreur message={erreur ?? 'Produit introuvable.'} onReessayer={charger} />
      </div>
    )
  }

  const disponible = varianteSelectionnee?.stock_disponible ?? 0
  const prixAffiche = varianteSelectionnee
    ? formatPrix(varianteSelectionnee.prix)
    : produit.prix_min === produit.prix_max
      ? formatPrix(produit.prix_min)
      : `Dès ${formatPrix(produit.prix_min)}`

  return (
    <div className="min-h-screen bg-background pb-[calc(var(--hauteur-nav-basse)+1.5rem)] pt-16">
      <EnteteMobile afficherRetour titre={produit.nom} />

      <div className="mx-auto max-w-page md:grid md:grid-cols-2 md:gap-8 md:px-4 md:pt-4">
        <GalerieImages images={produit.images ?? []} />

        <section className="px-4 pt-6 md:px-0">
          <h1 className="text-headline-md text-on-surface">{produit.nom}</h1>
          {produit.categorie && (
            <p className="mt-1 text-body-sm text-on-surface-variant">{produit.categorie.nom}</p>
          )}

          <p className="mt-4 text-display-lg-mobile text-primary">{prixAffiche}</p>

          {varianteSelectionnee && (
            <div className="mt-2 flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${disponible > 0 ? 'bg-green-500' : 'bg-outline'}`}
              />
              <span className="text-label-md text-on-surface-variant">
                {disponible > 0 ? `${disponible} en stock` : 'Rupture de stock'}
              </span>
            </div>
          )}

          {attributsDisponibles.length > 0 && (
            <div className="mt-6">
              {attributsDisponibles.map((attribut) => (
                <SelecteurAttribut
                  key={attribut.id}
                  nom={attribut.nom || 'Option'}
                  valeurs={attribut.valeurs}
                  valeurSelectionnee={selections[attribut.id] ?? null}
                  onSelect={(valeurId) => choisirValeur(attribut.id, valeurId)}
                />
              ))}
            </div>
          )}

          {produit.description && (
            <div className="mt-6">
              <h3 className="mb-2 text-label-md uppercase tracking-wider text-on-surface-variant">
                Description
              </h3>
              <p className="text-body-md leading-relaxed text-on-surface">{produit.description}</p>
            </div>
          )}

          {varianteSelectionnee && disponible > 0 && (
            <div className="mt-6 flex items-center justify-between rounded-xl border border-outline-variant/30 bg-surface-container-low p-3">
              <span className="text-label-md text-on-surface-variant">Quantité</span>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantite((q) => Math.max(1, q - 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm transition-transform active:scale-90"
                  aria-label="Diminuer la quantité"
                >
                  <span className="material-symbols-outlined">remove</span>
                </button>
                <span className="w-6 text-center text-headline-sm">{quantite}</span>
                <button
                  onClick={() => setQuantite((q) => Math.min(disponible, q + 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-on-primary shadow-sm transition-transform active:scale-90"
                  aria-label="Augmenter la quantité"
                >
                  <span className="material-symbols-outlined">add</span>
                </button>
              </div>
            </div>
          )}

          <div className="mb-8 mt-8">
            <button
              onClick={handleAjouter}
              disabled={!varianteSelectionnee || disponible <= 0}
              className="terracotta-gradient flex h-14 w-full items-center justify-center gap-2 rounded-xl text-on-primary shadow-lg transition-transform active:scale-[0.98] disabled:opacity-40"
            >
              <span className="material-symbols-outlined">add_shopping_cart</span>
              <span className="text-label-md">
                {!varianteSelectionnee
                  ? 'Choisis une option'
                  : disponible <= 0
                    ? 'Rupture de stock'
                    : 'Ajouter au panier'}
              </span>
            </button>
          </div>
        </section>
      </div>

      <BoutonWhatsAppFlottant />
      <NavBasse />
    </div>
  )
}