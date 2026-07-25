// frontend/src/features/panier/pages/Panier.tsx

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { creerCommande } from '../../commandes/api'
import { normalizeError } from '../../../shared/api/errors'
import { useToast } from '../../../shared/components/ToastContext'
import { EnteteMobile } from '../../../shared/components/EnteteMobile'
import { NavBasse } from '../../../shared/components/NavBasse'
import { formatPrix } from '../../../shared/utils/format'
import { ArticlePanierRow } from '../components/ArticlePanierRow'

export default function Panier() {
  const { articles, modifierQuantite, retirer, vider, total } = useCart()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [nomClient, setNomClient] = useState('')
  const [telephoneClient, setTelephoneClient] = useState('')
  const [localisation, setLocalisation] = useState('')
  const [erreurs, setErreurs] = useState<Record<string, string>>({})
  const [envoi, setEnvoi] = useState(false)

  function valider(): boolean {
    const nouvellesErreurs: Record<string, string> = {}
    if (telephoneClient.trim().replace(/\D/g, '').length < 8) {
      nouvellesErreurs.telephoneClient = 'Numéro de téléphone requis (8 chiffres minimum).'
    }
    setErreurs(nouvellesErreurs)
    return Object.keys(nouvellesErreurs).length === 0
  }

  async function handleCommander() {
    if (!valider()) return

    setEnvoi(true)
    try {
      const { commande, lien_whatsapp } = await creerCommande({
        lignes: articles.map((a) => ({ variante_id: a.varianteId, quantite: a.quantite })),
        nom_client: nomClient || undefined,
        telephone_client: telephoneClient,
        localisation: localisation || undefined,
      })
      vider()
      navigate('/confirmation', { state: { commande, lienWhatsapp: lien_whatsapp } })
    } catch (err) {
      const erreur = normalizeError(err)
      showToast(erreur.fieldErrors?.lignes?.[0] ?? erreur.message, 'error')
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="min-h-screen bg-background pb-[calc(var(--hauteur-nav-basse)+1.5rem)] pt-20">
      <EnteteMobile titre="Mon panier" afficherRetour />

      <div className="mx-auto max-w-page px-4">
        {articles.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-5xl">shopping_cart</span>
            <p className="text-body-md">Ton panier est vide.</p>
            <button
              onClick={() => navigate('/')}
              className="mt-2 rounded-xl bg-primary px-6 py-2 text-label-md text-on-primary"
            >
              Voir le catalogue
            </button>
          </div>
        ) : (
          <div className="md:grid md:grid-cols-3 md:gap-8">
            <div className="md:col-span-2">
              {articles.map((article) => (
                <ArticlePanierRow
                  key={article.varianteId}
                  article={article}
                  onModifierQuantite={(q) => modifierQuantite(article.varianteId, q)}
                  onRetirer={() => retirer(article.varianteId)}
                />
              ))}
            </div>

            <div className="mt-6 md:mt-0">
              <div className="rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-4 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-label-md text-on-surface-variant">Sous-total</span>
                  <span className="text-headline-sm text-primary">{formatPrix(total)}</span>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-label-md text-on-surface-variant">
                      Nom (optionnel)
                    </label>
                    <input
                      value={nomClient}
                      onChange={(e) => setNomClient(e.target.value)}
                      className="w-full rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
                      placeholder="Ton nom"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-label-md text-on-surface-variant">
                      Téléphone *
                    </label>
                    <input
                      value={telephoneClient}
                      onChange={(e) => setTelephoneClient(e.target.value)}
                      className={`w-full rounded-lg border px-3 py-2 outline-none focus:border-primary ${
                        erreurs.telephoneClient ? 'border-error' : 'border-outline-variant'
                      }`}
                      placeholder="70 00 00 00"
                    />
                    {erreurs.telephoneClient && (
                      <p className="mt-1 text-body-sm text-error">{erreurs.telephoneClient}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-label-md text-on-surface-variant">
                      Quartier / localisation (optionnel)
                    </label>
                    <input
                      value={localisation}
                      onChange={(e) => setLocalisation(e.target.value)}
                      className="w-full rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
                      placeholder="Ex: Pissy, Ouagadougou"
                    />
                  </div>
                </div>

                <button
                  onClick={handleCommander}
                  disabled={envoi}
                  className="terracotta-gradient mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-on-primary shadow-lg transition-transform active:scale-[0.98] disabled:opacity-60"
                >
                  {envoi ? (
                    <span className="material-symbols-outlined animate-spin">progress_activity</span>
                  ) : (
                    <span className="material-symbols-outlined">chat_bubble</span>
                  )}
                  <span className="text-label-md">{envoi ? 'Envoi...' : 'Commander'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <NavBasse />
    </div>
  )
}