// frontend/src/features/vendeur/pages/CommandeDetail.tsx

import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  obtenirCommande,
  modifierCommande,
  confirmerCommande,
  annulerCommande,
} from '../../commandes/api'
import type { Commande, StatutCommande } from '../../commandes/types'
import { normalizeError } from '../../../shared/api/errors'
import { useToast } from '../../../shared/components/ToastContext'
import { LayoutVendeur } from '../components/LayoutVendeur'
import { Spinner } from '../../../shared/components/Spinner'
import { EtatErreur } from '../../../shared/components/EtatErreur'
import { formatPrix } from '../../../shared/utils/format'

const LIBELLES_STATUT: Record<StatutCommande, string> = {
  en_attente: 'En attente',
  confirmee: 'Confirmée',
  expiree: 'Expirée',
  annulee: 'Annulée',
}

const STYLES_STATUT: Record<StatutCommande, string> = {
  en_attente: 'bg-tertiary-container/10 text-tertiary-container',
  confirmee: 'bg-green-600/10 text-green-600',
  expiree: 'bg-outline/10 text-outline',
  annulee: 'bg-error/10 text-error',
}

export default function CommandeDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [commande, setCommande] = useState<Commande | null>(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)

  const [fraisLivraison, setFraisLivraison] = useState('')
  const [referenceTransaction, setReferenceTransaction] = useState('')
  const [envoiFrais, setEnvoiFrais] = useState(false)
  const [envoiConfirmation, setEnvoiConfirmation] = useState(false)
  const [envoiAnnulation, setEnvoiAnnulation] = useState(false)

  async function charger() {
    if (!id) return
    setChargement(true)
    setErreur(null)
    try {
      const data = await obtenirCommande(Number(id))
      setCommande(data)
      setFraisLivraison(data.frais_livraison)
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

  async function handleEnregistrerFrais() {
    if (!commande) return
    setEnvoiFrais(true)
    try {
      const misAJour = await modifierCommande(commande.id, {
        frais_livraison: parseFloat(fraisLivraison) || 0,
      })
      setCommande(misAJour)
      showToast('Frais de livraison enregistrés.', 'success')
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    } finally {
      setEnvoiFrais(false)
    }
  }

  async function handleConfirmer() {
    if (!commande) return
    if (!confirm(`Confirmer la réception du paiement de ${formatPrix(commande.montant_total)} ?`)) {
      return
    }
    setEnvoiConfirmation(true)
    try {
      const misAJour = await confirmerCommande(commande.id, {
        reference_transaction: referenceTransaction || undefined,
        frais_livraison: parseFloat(fraisLivraison) || 0,
      })
      setCommande(misAJour)
      showToast('Commande confirmée.', 'success')
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    } finally {
      setEnvoiConfirmation(false)
    }
  }

  async function handleAnnuler() {
    if (!commande) return
    if (!confirm('Annuler cette commande ? Le stock réservé sera libéré.')) return
    setEnvoiAnnulation(true)
    try {
      const misAJour = await annulerCommande(commande.id)
      setCommande(misAJour)
      showToast('Commande annulée.', 'success')
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    } finally {
      setEnvoiAnnulation(false)
    }
  }

  if (chargement) {
    return (
      <LayoutVendeur titre="Détail de la commande">
        <Spinner label="Chargement..." />
      </LayoutVendeur>
    )
  }

  if (erreur || !commande) {
    return (
      <LayoutVendeur titre="Détail de la commande">
        <EtatErreur message={erreur ?? 'Commande introuvable.'} onReessayer={charger} />
      </LayoutVendeur>
    )
  }

  const enAttente = commande.statut === 'en_attente'

  return (
    <LayoutVendeur titre={`Commande ${commande.reference}`}>
      <button
        onClick={() => navigate('/vendeur/commandes')}
        className="mb-4 text-label-md text-primary hover:underline"
      >
        ← Retour à la liste
      </button>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <span
          className={`rounded-full px-3 py-1 text-label-sm font-bold uppercase ${STYLES_STATUT[commande.statut]}`}
        >
          {LIBELLES_STATUT[commande.statut]}
        </span>

        {enAttente && (
          <div className="flex gap-2">
            <button
              onClick={handleAnnuler}
              disabled={envoiAnnulation}
              className="rounded-full border border-error px-4 py-2 text-label-md text-error transition-colors hover:bg-error/5 disabled:opacity-60"
            >
              Annuler la commande
            </button>
            <button
              onClick={handleConfirmer}
              disabled={envoiConfirmation}
              className="flex items-center gap-2 rounded-full bg-[#2E7D32] px-4 py-2 text-label-md text-white shadow-md transition-transform active:scale-95 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-sm">check_circle</span>
              Confirmer le paiement
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
            <h3 className="mb-4 text-label-md font-bold text-on-surface">Informations client</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-label-sm uppercase tracking-wider text-on-surface-variant">Nom</p>
                <p className="font-semibold text-on-surface">{commande.nom_client ?? '—'}</p>
              </div>
              <div>
                <p className="text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Téléphone
                </p>
                <p className="font-semibold text-on-surface">{commande.telephone_client}</p>
              </div>
              <div>
                <p className="text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Localisation
                </p>
                <p className="font-semibold text-on-surface">{commande.localisation ?? '—'}</p>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm">
            <div className="flex items-center justify-between border-b border-outline-variant p-5">
              <h3 className="text-label-md font-bold text-on-surface">Articles</h3>
              <span className="rounded-full bg-primary-container/10 px-3 py-1 text-label-sm text-primary">
                {commande.lignes.length} article{commande.lignes.length > 1 ? 's' : ''}
              </span>
            </div>
            <div className="divide-y divide-outline-variant">
              {commande.lignes.map((ligne) => (
                <div key={ligne.id} className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-body-md text-on-surface">{ligne.libelle_produit}</p>
                    <p className="text-body-sm text-on-surface-variant">
                      Qté: {ligne.quantite} · Prix unitaire: {formatPrix(ligne.prix_unitaire)}
                    </p>
                  </div>
                  <p className="font-semibold text-primary">{formatPrix(ligne.montant_ligne)}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-1 bg-surface-container p-5">
              <div className="flex justify-between text-body-sm text-on-surface-variant">
                <span>Sous-total</span>
                <span>{formatPrix(commande.montant_sous_total)}</span>
              </div>
              <div className="flex justify-between text-body-sm text-on-surface-variant">
                <span>Livraison</span>
                <span>{formatPrix(commande.frais_livraison)}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-outline-variant pt-2">
                <span className="text-label-md text-on-surface">Total</span>
                <span className="text-headline-sm font-bold text-primary">
                  {formatPrix(commande.montant_total)}
                </span>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          {enAttente && (
            <section className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
              <h3 className="mb-3 text-label-md font-bold text-on-surface">Frais de livraison</h3>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={fraisLivraison}
                  onChange={(e) => setFraisLivraison(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
                />
                <button
                  onClick={handleEnregistrerFrais}
                  disabled={envoiFrais}
                  className="whitespace-nowrap rounded-lg bg-surface-container-high px-3 py-2 text-label-sm text-primary disabled:opacity-60"
                >
                  Enregistrer
                </button>
              </div>

              <h3 className="mb-2 mt-4 text-label-md font-bold text-on-surface">
                Référence de transaction
              </h3>
              <p className="mb-2 text-body-sm text-on-surface-variant">
                Optionnel — ex: référence Mobile Money reçue par l'acheteur.
              </p>
              <input
                value={referenceTransaction}
                onChange={(e) => setReferenceTransaction(e.target.value)}
                placeholder="Ex: MM123456"
                className="w-full rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
              />
            </section>
          )}

          {commande.reference_transaction && (
            <section className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
              <h3 className="mb-2 text-label-md font-bold text-on-surface">Transaction</h3>
              <p className="text-body-sm text-on-surface-variant">Référence</p>
              <p className="font-semibold text-on-surface">{commande.reference_transaction}</p>
            </section>
          )}

          <section className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
            <h3 className="mb-3 text-label-md font-bold text-on-surface">Historique</h3>
            <div className="space-y-3 text-body-sm">
              <div className="flex gap-3">
                <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-primary" />
                <div>
                  <p className="text-on-surface">Commande créée</p>
                  <p className="text-on-surface-variant">
                    {new Date(commande.created_at).toLocaleString('fr-FR')}
                  </p>
                </div>
              </div>
              {commande.confirmed_at && (
                <div className="flex gap-3">
                  <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-green-600" />
                  <div>
                    <p className="text-on-surface">Paiement confirmé</p>
                    <p className="text-on-surface-variant">
                      {new Date(commande.confirmed_at).toLocaleString('fr-FR')}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </LayoutVendeur>
  )
}