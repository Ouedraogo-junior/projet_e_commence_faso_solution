// frontend/src/features/commandes/pages/Confirmation.tsx

import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import type { Commande } from '../types'
import { obtenirParametresPublics, type ParametresPublics } from '../../../shared/api/parametresPublics'
import { EnteteMobile } from '../../../shared/components/EnteteMobile'
import { formatPrix } from '../../../shared/utils/format'

interface EtatConfirmation {
  commande: Commande
  lienWhatsapp: string
}

export default function Confirmation() {
  const navigate = useNavigate()
  const location = useLocation()
  const etat = location.state as EtatConfirmation | null
  const [parametres, setParametres] = useState<ParametresPublics | null>(null)

  useEffect(() => {
    obtenirParametresPublics()
      .then(setParametres)
      .catch(() => {
        // Pas critique : la section paiement s'affiche juste vide si l'appel échoue.
      })
  }, [])

  // Pas de commande en mémoire (ex: page rafraîchie) : rien à afficher, on
  // ne peut pas la retélécharger (endpoint réservé au vendeur).
  if (!etat) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
        <span className="material-symbols-outlined text-5xl text-outline">receipt_long</span>
        <h1 className="text-headline-sm text-on-surface">Aucune commande à afficher</h1>
        <p className="text-body-md text-on-surface-variant">
          Cette page ne s'affiche que juste après une commande. Si tu as rafraîchi la page,
          l'information a été perdue.
        </p>
        <button
          onClick={() => navigate('/')}
          className="rounded-xl bg-primary px-6 py-3 text-label-md text-on-primary"
        >
          Retour à la boutique
        </button>
      </div>
    )
  }

  const { commande, lienWhatsapp } = etat
  const minutesRestantes = Math.max(
    0,
    Math.round((new Date(commande.expires_at).getTime() - Date.now()) / 60000),
  )

  const montant = Math.round(parseFloat(commande.montant_total))
  const orange = parametres?.numero_orange_money?.replace(/\D/g, '') || null
  const moov = parametres?.numero_moov_money?.replace(/\D/g, '') || null
  const wave = parametres?.numero_wave?.replace(/\D/g, '') || null
  const aUnMoyenPaiement = Boolean(orange || moov || wave)

  return (
    <div className="min-h-screen bg-background">
      <EnteteMobile titre="Commande confirmée" />

      <main className="flex flex-col items-center justify-center px-4 pb-12 pt-24">
        <div className="w-full max-w-md rounded-3xl bg-surface-container-lowest p-6 text-center shadow-lg">
          <div className="mb-6 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-on-primary">
              <span className="material-symbols-outlined text-5xl">check_circle</span>
            </div>
          </div>

          <h2 className="mb-1 text-headline-md text-on-surface">Commande enregistrée !</h2>
          <div className="mb-4 inline-block rounded-full bg-primary-fixed px-3 py-1 text-label-md text-on-primary-fixed">
            {commande.reference}
          </div>

          <p className="mb-6 leading-relaxed text-body-md text-on-surface-variant">
            Clique ci-dessous pour finaliser sur WhatsApp.
            <br />
            <span className="font-bold text-primary">
              Ton stock est réservé pendant {minutesRestantes} minute{minutesRestantes > 1 ? 's' : ''}.
            </span>
          </p>

          <div className="mb-6 rounded-xl bg-surface-container-low p-4 text-left">
            {commande.lignes.map((ligne) => (
              <div key={ligne.id} className="flex justify-between py-1 text-body-sm">
                <span className="text-on-surface-variant">
                  {ligne.libelle_produit} x{ligne.quantite}
                </span>
                <span className="text-on-surface">{formatPrix(ligne.montant_ligne)}</span>
              </div>
            ))}
            <div className="mt-2 flex justify-between border-t border-outline-variant/30 pt-2">
              <span className="text-label-md text-on-surface">Total</span>
              <span className="text-label-md text-primary">{formatPrix(commande.montant_total)}</span>
            </div>
          </div>

          {aUnMoyenPaiement && (
            <div className="mb-6 rounded-xl border border-outline-variant/30 bg-surface-container-low p-4 text-left">
              <p className="mb-2 flex items-center gap-2 text-label-md font-bold text-on-surface">
                <span className="material-symbols-outlined text-primary">payments</span>
                Comment payer
              </p>
              <div className="space-y-2 text-body-sm text-on-surface">
                {orange && (
                  <p>
                    <span className="font-semibold text-primary">Orange Money :</span> compose{' '}
                    <span className="font-mono">*144*10*{orange}*{montant}#</span>
                  </p>
                )}
                {moov && (
                  <p>
                    <span className="font-semibold text-primary">Moov Money :</span> compose{' '}
                    <span className="font-mono">*555*2*{moov}*{montant}#</span>
                  </p>
                )}
                {wave && (
                  <p>
                    <span className="font-semibold text-primary">Wave :</span> envoie à{' '}
                    <span className="font-mono">{wave}</span>
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <a
              href={lienWhatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-14 items-center justify-center gap-2 rounded-xl bg-primary text-on-primary shadow-lg transition-transform active:scale-95"
            >
              <span className="material-symbols-outlined">chat_bubble</span>
              <span className="text-label-md">Ouvrir WhatsApp</span>
            </a>
            <button
              onClick={() => navigate('/')}
              className="flex h-14 items-center justify-center gap-2 rounded-xl border-2 border-outline-variant text-primary transition-transform active:scale-95"
            >
              <span className="material-symbols-outlined">shopping_bag</span>
              <span className="text-label-md">Retour à la boutique</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}