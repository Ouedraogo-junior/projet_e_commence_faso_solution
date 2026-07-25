// frontend/src/features/vendeur/pages/ProduitCreer.tsx

import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { listerCategories } from '../../catalogue/api'
import type { Categorie, Attribut, ValeurAttribut } from '../../catalogue/types'
import {
  creerProduitVendeur,
  creerCategorie,
  listerAttributsVendeur,
  creerAttribut,
  ajouterValeurAttribut,
} from '../api'
import { produitCartesien } from '../utils'
import { normalizeError } from '../../../shared/api/errors'
import { useToast } from '../../../shared/components/ToastContext'
import { LayoutVendeur } from '../components/LayoutVendeur'
import { Spinner } from '../../../shared/components/Spinner'

interface LigneVariante {
  cle: string
  valeurs: ValeurAttribut[]
  valeurIds: number[]
  prix: string
  stock: string
}

export default function ProduitCreer() {
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [chargementInitial, setChargementInitial] = useState(true)
  const [categories, setCategories] = useState<Categorie[]>([])
  const [attributsDisponibles, setAttributsDisponibles] = useState<Attribut[]>([])

  const [nom, setNom] = useState('')
  const [description, setDescription] = useState('')
  const [categorieId, setCategorieId] = useState<number | ''>('')
  const [nouvelleCategorie, setNouvelleCategorie] = useState('')

  const [attributsChoisis, setAttributsChoisis] = useState<number[]>([])
  const [valeursChoisies, setValeursChoisies] = useState<Record<number, number[]>>({})
  const [nouvelAttribut, setNouvelAttribut] = useState('')
  const [nouvellesValeurs, setNouvellesValeurs] = useState<Record<number, string>>({})

  const [lignes, setLignes] = useState<LigneVariante[]>([
    { cle: 'simple', valeurs: [], valeurIds: [], prix: '', stock: '0' },
  ])

  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    Promise.all([listerCategories(), listerAttributsVendeur()])
      .then(([cats, attrs]) => {
        setCategories(cats)
        setAttributsDisponibles(attrs)
      })
      .catch((err) => showToast(normalizeError(err).message, 'error'))
      .finally(() => setChargementInitial(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Régénère les lignes de variantes à chaque changement de sélection, en
  // conservant prix/stock déjà saisis pour les combinaisons encore valides.
  useEffect(() => {
    const tableauxValeurs: ValeurAttribut[][] = attributsChoisis
      .map((attributId) => {
        const attribut = attributsDisponibles.find((a) => a.id === attributId)
        const idsChoisis = valeursChoisies[attributId] ?? []
        return (attribut?.valeurs ?? []).filter((v) => idsChoisis.includes(v.id))
      })
      .filter((tableau) => tableau.length > 0)

    if (tableauxValeurs.length === 0) {
      setLignes((prev) => [
        {
          cle: 'simple',
          valeurs: [],
          valeurIds: [],
          prix: prev[0]?.prix ?? '',
          stock: prev[0]?.stock ?? '0',
        },
      ])
      return
    }

    const combinaisons = produitCartesien(tableauxValeurs)

    setLignes((prev) => {
      const prevParCle = new Map(prev.map((l) => [l.cle, l]))
      return combinaisons.map((combo) => {
        const cle = combo
          .map((v) => v.id)
          .sort((a, b) => a - b)
          .join('-')
        const existante = prevParCle.get(cle)
        return {
          cle,
          valeurs: combo,
          valeurIds: combo.map((v) => v.id),
          prix: existante?.prix ?? '',
          stock: existante?.stock ?? '0',
        }
      })
    })
  }, [attributsChoisis, valeursChoisies, attributsDisponibles])

  function toggleAttribut(id: number) {
    setAttributsChoisis((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]))
    setValeursChoisies((prev) => (prev[id] ? prev : { ...prev, [id]: [] }))
  }

  function toggleValeur(attributId: number, valeurId: number) {
    setValeursChoisies((prev) => {
      const actuelles = prev[attributId] ?? []
      const nouvelles = actuelles.includes(valeurId)
        ? actuelles.filter((v) => v !== valeurId)
        : [...actuelles, valeurId]
      return { ...prev, [attributId]: nouvelles }
    })
  }

  function modifierLigne(cle: string, champ: 'prix' | 'stock', valeur: string) {
    setLignes((prev) => prev.map((l) => (l.cle === cle ? { ...l, [champ]: valeur } : l)))
  }

  async function handleAjouterCategorie() {
    if (!nouvelleCategorie.trim()) return
    try {
      const categorie = await creerCategorie(nouvelleCategorie.trim())
      setCategories((prev) => [...prev, categorie])
      setCategorieId(categorie.id)
      setNouvelleCategorie('')
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    }
  }

  async function handleAjouterAttribut() {
    if (!nouvelAttribut.trim()) return
    try {
      const attribut = await creerAttribut(nouvelAttribut.trim())
      setAttributsDisponibles((prev) => [...prev, { ...attribut, valeurs: [] }])
      setNouvelAttribut('')
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    }
  }

  async function handleAjouterValeur(attributId: number) {
    const valeur = (nouvellesValeurs[attributId] ?? '').trim()
    if (!valeur) return
    try {
      const nouvelleValeur = await ajouterValeurAttribut(attributId, valeur)
      setAttributsDisponibles((prev) =>
        prev.map((a) => (a.id === attributId ? { ...a, valeurs: [...a.valeurs, nouvelleValeur] } : a)),
      )
      setNouvellesValeurs((prev) => ({ ...prev, [attributId]: '' }))
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!nom.trim()) {
      showToast('Le nom du produit est requis.', 'error')
      return
    }
    if (lignes.some((l) => !l.prix || parseFloat(l.prix) <= 0)) {
      showToast('Renseigne un prix pour chaque variante.', 'error')
      return
    }

    setEnvoi(true)
    try {
      const produit = await creerProduitVendeur({
        nom: nom.trim(),
        description: description.trim() || undefined,
        categorie_id: categorieId || null,
        variantes: lignes.map((l) => ({
          prix: parseFloat(l.prix),
          stock: parseInt(l.stock, 10) || 0,
          valeurs_attributs: l.valeurIds,
        })),
      })
      showToast('Produit créé. Ajoute maintenant des photos.', 'success')
      navigate(`/vendeur/produits/${produit.id}/modifier`)
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    } finally {
      setEnvoi(false)
    }
  }

  if (chargementInitial) {
    return (
      <LayoutVendeur titre="Nouveau produit">
        <Spinner label="Chargement..." />
      </LayoutVendeur>
    )
  }

  return (
    <LayoutVendeur titre="Nouveau produit">

        <button
        onClick={() => navigate('/vendeur/produits')}
        className="mt-0 mb-4 text-label-md text-primary hover:underline"
      >
        ← Retour à la liste des produits
      </button>

      <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
        <section className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
          <h3 className="mb-4 text-label-md font-bold text-on-surface">Informations générales</h3>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-label-sm text-on-surface-variant">Nom *</label>
              <input
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
                placeholder="Ex: T-shirt col rond"
                className="w-full rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-label-sm text-on-surface-variant">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full resize-none rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-label-sm text-on-surface-variant">Catégorie</label>
              <select
                value={categorieId}
                onChange={(e) => setCategorieId(e.target.value ? Number(e.target.value) : '')}
                className="w-full rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
              >
                <option value="">Aucune</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nom}
                  </option>
                ))}
              </select>
              <div className="mt-2 flex gap-2">
                <input
                  value={nouvelleCategorie}
                  onChange={(e) => setNouvelleCategorie(e.target.value)}
                  placeholder="Nouvelle catégorie"
                  className="flex-1 rounded-lg border border-outline-variant px-3 py-1.5 text-body-sm outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={handleAjouterCategorie}
                  className="rounded-lg bg-surface-container-high px-3 py-1.5 text-label-sm text-primary"
                >
                  Ajouter
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
          <h3 className="mb-1 text-label-md font-bold text-on-surface">Options du produit</h3>
          <p className="mb-4 text-body-sm text-on-surface-variant">
            Choisis les attributs qui s'appliquent (ex: Couleur, Taille), ou laisse vide pour un
            produit simple sans option.
          </p>

          <div className="mb-4 flex flex-wrap gap-2">
            {attributsDisponibles.map((attribut) => (
              <button
                key={attribut.id}
                type="button"
                onClick={() => toggleAttribut(attribut.id)}
                className={`rounded-full border px-4 py-1.5 text-label-sm ${
                  attributsChoisis.includes(attribut.id)
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-outline-variant text-on-surface'
                }`}
              >
                {attribut.nom}
              </button>
            ))}
            <div className="flex gap-2">
              <input
                value={nouvelAttribut}
                onChange={(e) => setNouvelAttribut(e.target.value)}
                placeholder="Nouvel attribut (ex: Matière)"
                className="rounded-full border border-outline-variant px-4 py-1.5 text-label-sm outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={handleAjouterAttribut}
                className="rounded-full bg-surface-container-high px-4 py-1.5 text-label-sm text-primary"
              >
                +
              </button>
            </div>
          </div>

          {attributsChoisis.map((attributId) => {
            const attribut = attributsDisponibles.find((a) => a.id === attributId)
            if (!attribut) return null
            return (
              <div key={attributId} className="mb-4">
                <p className="mb-2 text-label-sm text-on-surface-variant">
                  Valeurs pour "{attribut.nom}"
                </p>
                <div className="flex flex-wrap gap-2">
                  {attribut.valeurs.map((valeur) => (
                    <button
                      key={valeur.id}
                      type="button"
                      onClick={() => toggleValeur(attributId, valeur.id)}
                      className={`rounded-full border px-3 py-1 text-label-sm ${
                        (valeursChoisies[attributId] ?? []).includes(valeur.id)
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-outline-variant text-on-surface'
                      }`}
                    >
                      {valeur.valeur}
                    </button>
                  ))}
                  <div className="flex gap-1">
                    <input
                      value={nouvellesValeurs[attributId] ?? ''}
                      onChange={(e) =>
                        setNouvellesValeurs((prev) => ({ ...prev, [attributId]: e.target.value }))
                      }
                      placeholder="Nouvelle valeur"
                      className="w-32 rounded-full border border-outline-variant px-3 py-1 text-label-sm outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={() => handleAjouterValeur(attributId)}
                      className="rounded-full bg-surface-container-high px-3 py-1 text-label-sm text-primary"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </section>

        <section className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
          <h3 className="mb-4 text-label-md font-bold text-on-surface">
            Prix et stock {lignes.length > 1 ? `(${lignes.length} variantes)` : ''}
          </h3>
          <div className="space-y-2">
            {lignes.map((ligne) => (
              <div
                key={ligne.cle}
                className="flex items-center gap-3 rounded-lg bg-surface-container-low p-3"
              >
                <span className="flex-1 text-body-sm text-on-surface">
                  {ligne.valeurs.length > 0
                    ? ligne.valeurs.map((v) => v.valeur).join(' / ')
                    : 'Produit simple'}
                </span>
                <input
                  type="number"
                  value={ligne.prix}
                  onChange={(e) => modifierLigne(ligne.cle, 'prix', e.target.value)}
                  placeholder="Prix"
                  required
                  className="w-24 rounded-lg border border-outline-variant px-2 py-1.5 text-body-sm outline-none focus:border-primary"
                />
                <input
                  type="number"
                  value={ligne.stock}
                  onChange={(e) => modifierLigne(ligne.cle, 'stock', e.target.value)}
                  placeholder="Stock"
                  className="w-20 rounded-lg border border-outline-variant px-2 py-1.5 text-body-sm outline-none focus:border-primary"
                />
              </div>
            ))}
          </div>
        </section>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate('/vendeur/produits')}
            className="h-12 flex-1 rounded-xl border border-outline-variant text-label-md text-on-surface-variant"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={envoi}
            className="h-12 flex-1 rounded-xl bg-primary text-label-md text-on-primary shadow-md disabled:opacity-60"
          >
            {envoi ? 'Création...' : 'Créer le produit'}
          </button>
        </div>
      </form>
    </LayoutVendeur>
  )
}