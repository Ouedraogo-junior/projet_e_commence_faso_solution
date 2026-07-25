// frontend/src/features/vendeur/pages/Dashboard.tsx

import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { obtenirStatistiquesTableauDeBord } from '../api'
import type { Commande, StatutCommande } from '../../commandes/types'
import { normalizeError } from '../../../shared/api/errors'
import { useAuth } from '../../auth/AuthContext'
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

interface Compteurs {
  en_attente: number
  confirmee: number
  expiree: number
}

export default function Dashboard() {
  const { vendeur } = useAuth()
  const navigate = useNavigate()
  const [compteurs, setCompteurs] = useState<Compteurs | null>(null)
  const [dernieresCommandes, setDernieresCommandes] = useState<Commande[]>([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)

  async function charger() {
    setChargement(true)
    setErreur(null)
    try {
      const stats = await obtenirStatistiquesTableauDeBord()
      setCompteurs(stats.compteurs)
      setDernieresCommandes(stats.dernieres_commandes)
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
    <LayoutVendeur titre="Tableau de bord">
      <section className="mb-6 rounded-2xl bg-primary-container p-4 text-on-primary-container md:p-6">
        <h2 className="text-headline-sm font-bold">Bon retour, {vendeur?.name} 👋</h2>
        <p className="mt-1 text-body-sm opacity-90">Voici un aperçu de l'activité de ta boutique.</p>
      </section>

      {chargement && <Spinner label="Chargement du tableau de bord..." />}
      {!chargement && erreur && <EtatErreur message={erreur} onReessayer={charger} />}

      {!chargement && !erreur && compteurs && (
        <>
          <section className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-xl border-l-4 border-tertiary-container bg-surface-container-lowest p-4 shadow-sm">
              <span className="material-symbols-outlined mb-2 inline-block rounded-lg bg-tertiary-container/10 p-1.5 text-lg text-tertiary-container">
                pending_actions
              </span>
              <h4 className="mb-1 text-label-sm text-on-surface-variant">Commandes en attente</h4>
              <p className="text-headline-md font-bold text-tertiary-container">
                {compteurs.en_attente}
              </p>
            </div>
            <div className="rounded-xl border-l-4 border-green-600 bg-surface-container-lowest p-4 shadow-sm">
              <span className="material-symbols-outlined mb-2 inline-block rounded-lg bg-green-600/10 p-1.5 text-lg text-green-600">
                check_circle
              </span>
              <h4 className="mb-1 text-label-sm text-on-surface-variant">Confirmées</h4>
              <p className="text-headline-md font-bold text-green-600">{compteurs.confirmee}</p>
            </div>
            <div className="rounded-xl border-l-4 border-outline bg-surface-container-lowest p-4 shadow-sm">
              <span className="material-symbols-outlined mb-2 inline-block rounded-lg bg-outline/10 p-1.5 text-lg text-outline">
                event_busy
              </span>
              <h4 className="mb-1 text-label-sm text-on-surface-variant">Expirées</h4>
              <p className="text-headline-md font-bold text-outline">{compteurs.expiree}</p>
            </div>
          </section>

          <section className="rounded-xl bg-surface-container-lowest shadow-sm">
            <div className="flex items-center justify-between border-b border-outline-variant p-4">
              <div>
                <h3 className="text-label-md font-bold text-on-surface">Dernières commandes</h3>
                <p className="text-body-sm text-on-surface-variant">
                  Les {dernieresCommandes.length} plus récentes
                </p>
              </div>
              <Link to="/vendeur/commandes" className="text-label-sm text-primary hover:underline">
                Voir tout
              </Link>
            </div>

            {dernieresCommandes.length === 0 ? (
              <p className="p-4 text-center text-body-sm text-on-surface-variant">
                Aucune commande pour le moment.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-surface-container text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                    <tr>
                      <th className="px-4 py-2">Référence</th>
                      <th className="px-4 py-2">Client</th>
                      <th className="px-4 py-2">Montant</th>
                      <th className="px-4 py-2">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant text-body-sm">
                    {dernieresCommandes.map((commande) => (
                      <tr
                        key={commande.id}
                        onClick={() => navigate(`/vendeur/commandes/${commande.id}`)}
                        className="cursor-pointer transition-colors hover:bg-surface-variant/30"
                      >
                        <td className="px-4 py-3 font-semibold text-primary">{commande.reference}</td>
                        <td className="px-4 py-3">{commande.nom_client ?? commande.telephone_client}</td>
                        <td className="px-4 py-3 font-bold">{formatPrix(commande.montant_total)}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${STYLES_STATUT[commande.statut]}`}
                          >
                            {LIBELLES_STATUT[commande.statut]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </LayoutVendeur>
  )
}