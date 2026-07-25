// frontend/src/features/catalogue/pages/FicheProduit.tsx

import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { obtenirProduit } from '../api'
import { creerCommande } from '../../commandes/api'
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
  const [afficherFormWhatsapp, setAfficherFormWhatsapp] = useState(false)
  const [telephoneWhatsapp, setTelephoneWhatsapp] = useState('')
  const [envoiWhatsapp, setEnvoiWhatsapp] = useState(false)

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
    setAfficherFormWhatsapp(false)
    setTelephoneWhatsapp('')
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

  async function handleCommanderWhatsapp() {
    if (!produit || !varianteSelectionnee) return
    const disponible = varianteSelectionnee.stock_disponible ?? 0
    if (disponible <= 0) {
      showToast('Ce produit est en rupture de stock.', 'error')
      return
    }
    if (telephoneWhatsapp.trim().replace(/\D/g, '').length < 8) {
      showToast('Numéro de téléphone requis (8 chiffres minimum).', 'error')
      return
    }

    setEnvoiWhatsapp(true)
    try {
      const { lien_whatsapp } = await creerCommande({
        lignes: [{ variante_id: varianteSelectionnee.id, quantite }],
        telephone_client: telephoneWhatsapp,
      })
      window.open(lien_whatsapp, '_blank', 'noopener,noreferrer')
      showToast('Commande enregistrée, stock réservé !', 'success')
      setAfficherFormWhatsapp(false)
      setTelephoneWhatsapp('')
    } catch (err) {
      const erreur = normalizeError(err)
      showToast(erreur.fieldErrors?.lignes?.[0] ?? erreur.message, 'error')
    } finally {
      setEnvoiWhatsapp(false)
    }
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

          <div className="mt-8">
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

          <div className="mb-8 mt-3">
            {!afficherFormWhatsapp ? (
              <button
                onClick={() => {
                  if (!varianteSelectionnee) {
                    showToast('Choisis une option avant de continuer.', 'error')
                    return
                  }
                  setAfficherFormWhatsapp(true)
                }}
                disabled={!varianteSelectionnee || disponible <= 0}
                className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] text-white shadow-lg transition-transform active:scale-[0.98] disabled:opacity-40"
              >
                <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
                <span className="text-label-md">
                  {!varianteSelectionnee
                    ? 'Choisis une option'
                    : disponible <= 0
                      ? 'Rupture de stock'
                      : 'Commander via WhatsApp'}
                </span>
              </button>
            ) : (
              <div className="rounded-xl border border-outline-variant/30 bg-surface-container-low p-4">
                <label className="mb-2 flex items-center gap-2 text-label-md text-on-surface-variant">
                  <span className="material-symbols-outlined">call</span>
                  Ton numéro de téléphone
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={telephoneWhatsapp}
                  onChange={(e) => setTelephoneWhatsapp(e.target.value)}
                  placeholder="70 00 00 00"
                  autoFocus
                  className="w-full rounded-lg border border-outline-variant px-4 py-3 text-body-lg outline-none focus:border-primary"
                />
                <button
                  onClick={handleCommanderWhatsapp}
                  disabled={envoiWhatsapp}
                  className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] text-white transition-transform active:scale-[0.98] disabled:opacity-60"
                >
                  {envoiWhatsapp ? (
                    <span className="material-symbols-outlined animate-spin">progress_activity</span>
                  ) : (
                    <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                    </svg>
                  )}
                  <span className="text-label-md">
                    {envoiWhatsapp ? 'Envoi...' : 'Envoyer et ouvrir WhatsApp'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      <BoutonWhatsAppFlottant />
      <NavBasse />
    </div>
  )
}