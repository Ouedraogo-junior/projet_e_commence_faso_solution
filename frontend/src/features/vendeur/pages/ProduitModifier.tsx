// frontend/src/features/vendeur/pages/ProduitModifier.tsx

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { obtenirProduit, listerCategories } from '../../catalogue/api'
import type { Produit, Categorie, Attribut } from '../../catalogue/types'
import {
  modifierProduitVendeur,
  modifierVariante,
  ajouterVariante,
  supprimerVariante,
  listerAttributsVendeur,
  ajouterMediaFichier,
  supprimerMedia,
  creerCategorie,
} from '../api'
import { normalizeError } from '../../../shared/api/errors'
import { useToast } from '../../../shared/components/ToastContext'
import { LayoutVendeur } from '../components/LayoutVendeur'
import { Spinner } from '../../../shared/components/Spinner'
import { EtatErreur } from '../../../shared/components/EtatErreur'

export default function ProduitModifier() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [produit, setProduit] = useState<Produit | null>(null)
  const [categories, setCategories] = useState<Categorie[]>([])
  const [attributsDisponibles, setAttributsDisponibles] = useState<Attribut[]>([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)

  const [nom, setNom] = useState('')
  const [description, setDescription] = useState('')
  const [categorieId, setCategorieId] = useState<number | ''>('')
  const [statut, setStatut] = useState<'actif' | 'inactif'>('actif')
  const [nouvelleCategorie, setNouvelleCategorie] = useState('')
  const [envoiInfos, setEnvoiInfos] = useState(false)

  const [nouvelleValeurParAttribut, setNouvelleValeurParAttribut] = useState<
    Record<number, number | ''>
  >({})
  const [prixNouvelleVariante, setPrixNouvelleVariante] = useState('')
  const [stockNouvelleVariante, setStockNouvelleVariante] = useState('')
  const [ajoutVarianteEnCours, setAjoutVarianteEnCours] = useState(false)

  async function charger() {
    if (!id) return
    setChargement(true)
    setErreur(null)
    try {
      const [data, cats, attrs] = await Promise.all([
        obtenirProduit(Number(id)),
        listerCategories(),
        listerAttributsVendeur(),
      ])
      setProduit(data)
      setNom(data.nom)
      setDescription(data.description ?? '')
      setCategorieId(data.categorie_id ?? '')
      setStatut(data.statut)
      setCategories(cats)
      setAttributsDisponibles(attrs)
    } catch (err) {
      setErreur(normalizeError(err).message)
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    charger()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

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

  async function handleEnregistrerInfos(e: FormEvent) {
    e.preventDefault()
    if (!produit) return
    setEnvoiInfos(true)
    try {
      const misAJour = await modifierProduitVendeur(produit.id, {
        nom: nom.trim(),
        description: description.trim() || undefined,
        categorie_id: categorieId || null,
        statut,
      })
      setProduit((prev) => (prev ? { ...prev, ...misAJour } : prev))
      showToast('Informations enregistrées.', 'success')
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    } finally {
      setEnvoiInfos(false)
    }
  }

  async function handleModifierVariante(
    varianteId: number,
    champ: 'prix' | 'stock' | 'statut',
    valeur: string,
  ) {
    try {
      const payload =
        champ === 'statut'
          ? { statut: valeur as 'actif' | 'inactif' }
          : champ === 'prix'
            ? { prix: parseFloat(valeur) }
            : { stock: parseInt(valeur, 10) || 0 }
      const misAJour = await modifierVariante(varianteId, payload)
      setProduit((prev) =>
        prev
          ? {
              ...prev,
              variantes: prev.variantes.map((v) => (v.id === varianteId ? { ...v, ...misAJour } : v)),
            }
          : prev,
      )
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    }
  }

  async function handleSupprimerVariante(varianteId: number) {
    if (!confirm('Supprimer cette variante ?')) return
    try {
      await supprimerVariante(varianteId)
      setProduit((prev) =>
        prev ? { ...prev, variantes: prev.variantes.filter((v) => v.id !== varianteId) } : prev,
      )
      showToast('Variante supprimée.', 'success')
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    }
  }

  // Attributs déjà utilisés par ce produit (ceux dans lesquels on peut ajouter une variante).
  const attributsUtilises: Attribut[] = produit
    ? Array.from(
        new Map(
          produit.variantes
            .flatMap((v) => v.valeurs_attributs)
            .map((val) => [val.attribut_id, attributsDisponibles.find((a) => a.id === val.attribut_id)]),
        ).values(),
      ).filter((a): a is Attribut => Boolean(a))
    : []

  async function handleAjouterVariante() {
    if (!produit) return
    if (!prixNouvelleVariante) {
      showToast('Renseigne un prix.', 'error')
      return
    }
    const valeurIds = Object.values(nouvelleValeurParAttribut).filter((v): v is number => v !== '')
    if (attributsUtilises.length > 0 && valeurIds.length !== attributsUtilises.length) {
      showToast('Choisis une valeur pour chaque option.', 'error')
      return
    }
    setAjoutVarianteEnCours(true)
    try {
      const nouvelleVariante = await ajouterVariante(produit.id, {
        prix: parseFloat(prixNouvelleVariante),
        stock: parseInt(stockNouvelleVariante, 10) || 0,
        valeurs_attributs: valeurIds,
      })
      setProduit((prev) => (prev ? { ...prev, variantes: [...prev.variantes, nouvelleVariante] } : prev))
      setPrixNouvelleVariante('')
      setStockNouvelleVariante('')
      setNouvelleValeurParAttribut({})
      showToast('Variante ajoutée.', 'success')
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    } finally {
      setAjoutVarianteEnCours(false)
    }
  }

  async function handleUploadImage(e: ChangeEvent<HTMLInputElement>) {
    const fichier = e.target.files?.[0]
    if (!fichier || !produit) return
    try {
      await ajouterMediaFichier(produit.id, fichier)
      const misAJour = await obtenirProduit(produit.id)
      setProduit(misAJour)
      showToast('Photo ajoutée.', 'success')
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    } finally {
      e.target.value = ''
    }
  }

  async function handleSupprimerImage(mediaId: number) {
    try {
      await supprimerMedia(mediaId)
      setProduit((prev) =>
        prev ? { ...prev, images: prev.images?.filter((m) => m.id !== mediaId) } : prev,
      )
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    }
  }

  if (chargement) {
    return (
      <LayoutVendeur titre="Modifier le produit">
        <Spinner label="Chargement..." />
      </LayoutVendeur>
    )
  }

  if (erreur || !produit) {
    return (
      <LayoutVendeur titre="Modifier le produit">
        <EtatErreur message={erreur ?? 'Produit introuvable.'} onReessayer={charger} />
      </LayoutVendeur>
    )
  }

  return (
    <LayoutVendeur titre={`Modifier — ${produit.nom}`}>
        <button
        onClick={() => navigate('/vendeur/produits')}
        className="mt-0 mb-4 text-label-md text-primary hover:underline"
      >
        ← Retour à la liste des produits
      </button>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
          <h3 className="mb-4 text-label-md font-bold text-on-surface">Informations générales</h3>
          <form onSubmit={handleEnregistrerInfos} className="space-y-3">
            <div>
              <label className="mb-1 block text-label-sm text-on-surface-variant">Nom</label>
              <input
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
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
            <div>
              <label className="mb-1 block text-label-sm text-on-surface-variant">Statut</label>
              <div className="flex gap-2">
                {(['actif', 'inactif'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatut(s)}
                    className={`rounded-lg px-4 py-2 text-label-sm ${
                      statut === s
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}
                  >
                    {s === 'actif' ? 'Actif' : 'Inactif'}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              disabled={envoiInfos}
              className="mt-2 h-11 w-full rounded-lg bg-primary text-label-md text-on-primary shadow-md disabled:opacity-60"
            >
              {envoiInfos ? 'Enregistrement...' : 'Enregistrer les informations'}
            </button>
          </form>
        </section>

        <section className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
          <h3 className="mb-4 text-label-md font-bold text-on-surface">Photos</h3>
          <div className="mb-4 flex flex-wrap gap-3">
            {produit.images?.map((media) => (
              <div key={media.id} className="group relative h-20 w-20 overflow-hidden rounded-lg">
                <img src={media.url} alt="" className="h-full w-full object-cover" />
                <button
                  onClick={() => handleSupprimerImage(media.id)}
                  className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <span className="material-symbols-outlined">delete</span>
                </button>
              </div>
            ))}
          </div>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-outline-variant py-4 text-label-md text-on-surface-variant transition-colors hover:border-primary hover:text-primary">
            <span className="material-symbols-outlined">add_a_photo</span>
            Ajouter une photo
            <input type="file" accept="image/*" onChange={handleUploadImage} className="hidden" />
          </label>
        </section>
      </div>

      <section className="mt-6 rounded-xl bg-surface-container-lowest p-5 shadow-sm">
        <h3 className="mb-4 text-label-md font-bold text-on-surface">Variantes</h3>
        <div className="mb-4 overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
              <tr>
                <th className="py-2 pr-4">Options</th>
                <th className="py-2 pr-4">Prix</th>
                <th className="py-2 pr-4">Stock</th>
                <th className="py-2 pr-4">Statut</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant text-body-sm">
              {produit.variantes.map((variante) => (
                <tr key={variante.id}>
                  <td className="py-2 pr-4">
                    {variante.valeurs_attributs.length > 0
                      ? variante.valeurs_attributs.map((v) => v.valeur).join(' / ')
                      : 'Standard'}
                  </td>
                  <td className="py-2 pr-4">
                    <input
                      type="number"
                      defaultValue={variante.prix}
                      onBlur={(e) => handleModifierVariante(variante.id, 'prix', e.target.value)}
                      className="w-24 rounded-lg border border-outline-variant px-2 py-1 outline-none focus:border-primary"
                    />
                  </td>
                  <td className="py-2 pr-4">
                    <input
                      type="number"
                      defaultValue={variante.stock}
                      onBlur={(e) => handleModifierVariante(variante.id, 'stock', e.target.value)}
                      className="w-20 rounded-lg border border-outline-variant px-2 py-1 outline-none focus:border-primary"
                    />
                  </td>
                  <td className="py-2 pr-4">
                    <select
                      value={variante.statut}
                      onChange={(e) => handleModifierVariante(variante.id, 'statut', e.target.value)}
                      className="rounded-lg border border-outline-variant px-2 py-1 outline-none focus:border-primary"
                    >
                      <option value="actif">Actif</option>
                      <option value="inactif">Inactif</option>
                    </select>
                  </td>
                  <td className="py-2 text-right">
                    <button
                      onClick={() => handleSupprimerVariante(variante.id)}
                      className="rounded-lg p-1.5 text-error hover:bg-error-container/20"
                    >
                      <span className="material-symbols-outlined text-lg">delete</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-lg bg-surface-container-low p-4">
          <p className="mb-3 text-label-sm font-bold text-on-surface-variant">Ajouter une variante</p>
          <div className="flex flex-wrap items-end gap-3">
            {attributsUtilises.map((attribut) => (
              <div key={attribut.id}>
                <label className="mb-1 block text-label-sm text-on-surface-variant">
                  {attribut.nom}
                </label>
                <select
                  value={nouvelleValeurParAttribut[attribut.id] ?? ''}
                  onChange={(e) =>
                    setNouvelleValeurParAttribut((prev) => ({
                      ...prev,
                      [attribut.id]: e.target.value ? Number(e.target.value) : '',
                    }))
                  }
                  className="rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
                >
                  <option value="">Choisir</option>
                  {attribut.valeurs.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.valeur}
                    </option>
                  ))}
                </select>
              </div>
            ))}
            <div>
              <label className="mb-1 block text-label-sm text-on-surface-variant">Prix</label>
              <input
                type="number"
                value={prixNouvelleVariante}
                onChange={(e) => setPrixNouvelleVariante(e.target.value)}
                className="w-24 rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-label-sm text-on-surface-variant">Stock</label>
              <input
                type="number"
                value={stockNouvelleVariante}
                onChange={(e) => setStockNouvelleVariante(e.target.value)}
                className="w-20 rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
              />
            </div>
            <button
              onClick={handleAjouterVariante}
              disabled={ajoutVarianteEnCours}
              className="h-10 rounded-lg bg-primary px-4 text-label-sm text-on-primary disabled:opacity-60"
            >
              Ajouter
            </button>
          </div>
        </div>
      </section>

      
    </LayoutVendeur>
  )
}