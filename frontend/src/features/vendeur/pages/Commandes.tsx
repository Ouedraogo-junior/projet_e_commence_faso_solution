// frontend/src/features/vendeur/pages/Commandes.tsx

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { listerCommandes } from '../../commandes/api'
import type { Commande, StatutCommande } from '../../commandes/types'
import { normalizeError } from '../../../shared/api/errors'
import { LayoutVendeur } from '../components/LayoutVendeur'
import { Spinner } from '../../../shared/components/Spinner'
import { EtatErreur } from '../../../shared/components/EtatErreur'
import { formatPrix } from '../../../shared/utils/format'

const FILTRES: { valeur: StatutCommande | 'toutes'; label: string }[] = [
  { valeur: 'toutes', label: 'Toutes' },
  { valeur: 'en_attente', label: 'En attente' },
  { valeur: 'confirmee', label: 'Confirmées' },
  { valeur: 'expiree', label: 'Expirées' },
  { valeur: 'annulee', label: 'Annulées' },
]

const STYLES_STATUT: Record<StatutCommande, string> = {
  en_attente: 'bg-tertiary-container/10 text-tertiary-container',
  confirmee: 'bg-green-600/10 text-green-600',
  expiree: 'bg-outline/10 text-outline',
  annulee: 'bg-error/10 text-error',
}

const LIBELLES_STATUT: Record<StatutCommande, string> = {
  en_attente: 'En attente',
  confirmee: 'Confirmée',
  expiree: 'Expirée',
  annulee: 'Annulée',
}

export default function Commandes() {
  const navigate = useNavigate()
  const [filtre, setFiltre] = useState<StatutCommande | 'toutes'>('toutes')
  const [page, setPage] = useState(1)
  const [commandes, setCommandes] = useState<Commande[]>([])
  const [dernierePage, setDernierePage] = useState(1)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)

  async function charger() {
    setChargement(true)
    setErreur(null)
    try {
      const reponse = await listerCommandes({
        statut: filtre === 'toutes' ? undefined : filtre,
        page,
      })
      setCommandes(reponse.data)
      setDernierePage(reponse.last_page)
    } catch (err) {
      setErreur(normalizeError(err).message)
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    charger()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtre, page])

  function changerFiltre(nouveau: StatutCommande | 'toutes') {
    setFiltre(nouveau)
    setPage(1)
  }

  return (
    <LayoutVendeur titre="Commandes">
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTRES.map((f) => (
          <button
            key={f.valeur}
            onClick={() => changerFiltre(f.valeur)}
            className={`rounded-lg px-4 py-2 text-label-md ${
              filtre === f.valeur
                ? 'bg-primary-container/20 text-primary'
                : 'text-on-surface-variant hover:bg-surface-variant'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {chargement && <Spinner label="Chargement des commandes..." />}
      {!chargement && erreur && <EtatErreur message={erreur} onReessayer={charger} />}

      {!chargement && !erreur && commandes.length === 0 && (
        <p className="py-12 text-center text-body-md text-on-surface-variant">
          Aucune commande pour ce filtre.
        </p>
      )}

      {!chargement && !erreur && commandes.length > 0 && (
        <div className="overflow-x-auto rounded-xl bg-surface-container-lowest shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-surface-container text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
              <tr>
                <th className="px-4 py-3">Référence</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Articles</th>
                <th className="px-4 py-3">Montant</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant text-body-sm">
              {commandes.map((commande) => (
                <tr
                  key={commande.id}
                  onClick={() => navigate(`/vendeur/commandes/${commande.id}`)}
                  className="cursor-pointer transition-colors hover:bg-surface-variant/30"
                >
                  <td className="px-4 py-3 font-semibold text-primary">{commande.reference}</td>
                  <td className="px-4 py-3">
                    <p className="text-on-surface">{commande.nom_client ?? '—'}</p>
                    <p className="text-body-sm text-on-surface-variant">{commande.telephone_client}</p>
                  </td>
                  <td className="px-4 py-3 text-on-surface-variant">
                    {commande.lignes.reduce((s, l) => s + l.quantite, 0)} article
                    {commande.lignes.reduce((s, l) => s + l.quantite, 0) > 1 ? 's' : ''}
                  </td>
                  <td className="px-4 py-3 font-bold">{formatPrix(commande.montant_total)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${STYLES_STATUT[commande.statut]}`}
                    >
                      {LIBELLES_STATUT[commande.statut]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-on-surface-variant">
                    <span className="material-symbols-outlined text-lg">chevron_right</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {dernierePage > 1 && (
            <div className="flex items-center justify-between border-t border-outline-variant p-4">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-lg border border-outline-variant px-3 py-1.5 text-label-sm disabled:opacity-40"
              >
                Précédent
              </button>
              <span className="text-body-sm text-on-surface-variant">
                Page {page} / {dernierePage}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(dernierePage, p + 1))}
                disabled={page === dernierePage}
                className="rounded-lg border border-outline-variant px-3 py-1.5 text-label-sm disabled:opacity-40"
              >
                Suivant
              </button>
            </div>
          )}
        </div>
      )}
    </LayoutVendeur>
  )
}