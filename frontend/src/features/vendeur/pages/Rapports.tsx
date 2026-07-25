// frontend/src/features/vendeur/pages/Rapports.tsx

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { obtenirRapport, type Rapport } from '../api'
import { normalizeError } from '../../../shared/api/errors'
import { LayoutVendeur } from '../components/LayoutVendeur'
import { Spinner } from '../../../shared/components/Spinner'
import { EtatErreur } from '../../../shared/components/EtatErreur'
import { formatPrix } from '../../../shared/utils/format'

export default function Rapports() {
  const navigate = useNavigate()
  const [dateDebut, setDateDebut] = useState('')
  const [dateFin, setDateFin] = useState('')
  const [rapport, setRapport] = useState<Rapport | null>(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)

  async function charger() {
    setChargement(true)
    setErreur(null)
    try {
      const data = await obtenirRapport({
        date_debut: dateDebut || undefined,
        date_fin: dateFin || undefined,
      })
      setRapport(data)
    } catch (err) {
      setErreur(normalizeError(err).message)
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    charger()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleReinitialiser() {
    setDateDebut('')
    setDateFin('')
  }

  return (
    <LayoutVendeur titre="Rapports">
      <div className="mb-6 flex flex-wrap items-end gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
        <div>
          <label className="mb-1 block text-label-sm text-on-surface-variant">Du</label>
          <input
            type="date"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
            className="rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
          />
        </div>
        <div>
          <label className="mb-1 block text-label-sm text-on-surface-variant">Au</label>
          <input
            type="date"
            value={dateFin}
            onChange={(e) => setDateFin(e.target.value)}
            className="rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
          />
        </div>
        <button
          onClick={charger}
          className="h-10 rounded-lg bg-primary px-4 text-label-sm text-on-primary shadow-sm"
        >
          Appliquer
        </button>
        {(dateDebut || dateFin) && (
          <button
            onClick={handleReinitialiser}
            className="h-10 rounded-lg px-4 text-label-sm text-on-surface-variant hover:bg-surface-variant"
          >
            Tout l'historique
          </button>
        )}
        <p className="ml-auto text-body-sm text-on-surface-variant">
          {dateDebut || dateFin ? 'Période personnalisée' : "Tout l'historique"}
        </p>
      </div>

      {chargement && <Spinner label="Chargement du rapport..." />}
      {!chargement && erreur && <EtatErreur message={erreur} onReessayer={charger} />}

      {!chargement && !erreur && rapport && (
        <>
          <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl bg-surface-container-lowest p-4 shadow-sm lg:col-span-2">
              <p className="text-label-sm text-on-surface-variant">Revenus (confirmées)</p>
              <p className="text-headline-md font-bold text-primary">
                {formatPrix(rapport.revenus.total)}
              </p>
            </div>
            <div className="rounded-xl bg-surface-container-lowest p-4 shadow-sm">
              <p className="text-label-sm text-on-surface-variant">Confirmées</p>
              <p className="text-headline-sm font-bold text-green-600">
                {rapport.revenus.nombre_confirmees}
              </p>
            </div>
            <div className="rounded-xl bg-surface-container-lowest p-4 shadow-sm">
              <p className="text-label-sm text-on-surface-variant">En attente</p>
              <p className="text-headline-sm font-bold text-tertiary-container">
                {rapport.revenus.nombre_en_attente}
              </p>
            </div>
            <div className="rounded-xl bg-surface-container-lowest p-4 shadow-sm">
              <p className="text-label-sm text-on-surface-variant">Expirées / Annulées</p>
              <p className="text-headline-sm font-bold text-outline">
                {rapport.revenus.nombre_expirees + rapport.revenus.nombre_annulees}
              </p>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
              <h3 className="mb-1 text-label-md font-bold text-on-surface">
                Produits les plus vendus
              </h3>
              <p className="mb-4 text-body-sm text-on-surface-variant">
                Basé sur les commandes confirmées de la période.
              </p>
              {rapport.produits_plus_vendus.length === 0 ? (
                <p className="py-6 text-center text-body-sm text-on-surface-variant">
                  Aucune vente confirmée pour cette période.
                </p>
              ) : (
                <div className="divide-y divide-outline-variant">
                  {rapport.produits_plus_vendus.map((produit, index) => (
                    <div
                      key={produit.variante_id}
                      onClick={() =>
                        produit.produit_id &&
                        navigate(`/vendeur/produits/${produit.produit_id}/modifier`)
                      }
                      className={`flex items-center gap-3 py-3 ${
                        produit.produit_id
                          ? 'cursor-pointer transition-colors hover:bg-surface-variant/30'
                          : ''
                      }`}
                    >
                      <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary-container/10 text-label-sm font-bold text-primary">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-body-sm text-on-surface">{produit.libelle}</p>
                        <p className="text-label-sm text-on-surface-variant">
                          {produit.quantite_vendue} vendu{produit.quantite_vendue > 1 ? 's' : ''}
                        </p>
                      </div>
                      <p className="font-semibold text-primary">{formatPrix(produit.revenu)}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
              <h3 className="mb-1 text-label-md font-bold text-on-surface">Stock faible</h3>
              <p className="mb-4 text-body-sm text-on-surface-variant">
                Variantes à {rapport.seuil_stock_faible} unité
                {rapport.seuil_stock_faible > 1 ? 's' : ''} disponibles ou moins.
              </p>
              {rapport.stock_faible.length === 0 ? (
                <p className="py-6 text-center text-body-sm text-on-surface-variant">
                  Aucune alerte de stock pour le moment.
                </p>
              ) : (
                <div className="divide-y divide-outline-variant">
                  {rapport.stock_faible.map((variante) => (
                    <div
                      key={variante.variante_id}
                      onClick={() => navigate(`/vendeur/produits/${variante.produit_id}/modifier`)}
                      className="flex cursor-pointer items-center justify-between py-3 transition-colors hover:bg-surface-variant/30"
                    >
                      <p className="text-body-sm text-on-surface">{variante.libelle}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          variante.stock_disponible === 0
                            ? 'bg-error/10 text-error'
                            : 'bg-tertiary-container/10 text-tertiary-container'
                        }`}
                      >
                        {variante.stock_disponible} restant{variante.stock_disponible > 1 ? 's' : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </LayoutVendeur>
  )
}