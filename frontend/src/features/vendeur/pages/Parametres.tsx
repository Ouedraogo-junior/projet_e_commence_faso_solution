// frontend/src/features/vendeur/pages/Parametres.tsx

import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../../auth/AuthContext'
import {
  listerParametres,
  modifierParametre,
  listerUtilisateurs,
  creerUtilisateur,
  modifierUtilisateur,
  supprimerUtilisateur,
  listerActivites,
  type Utilisateur,
  type Activite,
} from '../api'
import { normalizeError } from '../../../shared/api/errors'
import { useToast } from '../../../shared/components/ToastContext'
import { LayoutVendeur } from '../components/LayoutVendeur'
import { Spinner } from '../../../shared/components/Spinner'
import { EtatErreur } from '../../../shared/components/EtatErreur'

export default function Parametres() {
  const { vendeur, mettreAJourVendeur } = useAuth()
  const { showToast } = useToast()

  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)

  // Mon compte
  const [nom, setNom] = useState('')
  const [pseudo, setPseudo] = useState('')
  const [nouveauMotDePasse, setNouveauMotDePasse] = useState('')
  const [envoiCompte, setEnvoiCompte] = useState(false)

  // Numéro WhatsApp
  const [numeroWhatsapp, setNumeroWhatsapp] = useState('')
  const [envoiWhatsapp, setEnvoiWhatsapp] = useState(false)

  // Numéros Mobile Money
  const [numeroOrangeMoney, setNumeroOrangeMoney] = useState('')
  const [numeroMoovMoney, setNumeroMoovMoney] = useState('')
  const [numeroWave, setNumeroWave] = useState('')
  const [envoiMobileMoney, setEnvoiMobileMoney] = useState(false)

  // Utilisateurs
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([])
  const [nouveauNom, setNouveauNom] = useState('')
  const [nouveauPseudo, setNouveauPseudo] = useState('')
  const [nouveauMotDePasseUtilisateur, setNouveauMotDePasseUtilisateur] = useState('')
  const [envoiUtilisateur, setEnvoiUtilisateur] = useState(false)

  // Journal d'activité
  const [activites, setActivites] = useState<Activite[]>([])

  async function charger() {
    setChargement(true)
    setErreur(null)
    try {
      const [params, users, activitesReponse] = await Promise.all([
        listerParametres(),
        listerUtilisateurs(),
        listerActivites(),
      ])
      setNumeroWhatsapp(params.find((p) => p.cle === 'numero_whatsapp')?.valeur ?? '')
      setNumeroOrangeMoney(params.find((p) => p.cle === 'numero_orange_money')?.valeur ?? '')
      setNumeroMoovMoney(params.find((p) => p.cle === 'numero_moov_money')?.valeur ?? '')
      setNumeroWave(params.find((p) => p.cle === 'numero_wave')?.valeur ?? '')
      setUtilisateurs(users)
      setActivites(activitesReponse.data)
      if (vendeur) {
        setNom(vendeur.name)
        setPseudo(vendeur.pseudo)
      }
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

  async function handleEnregistrerCompte(e: FormEvent) {
    e.preventDefault()
    if (!vendeur) return
    setEnvoiCompte(true)
    try {
      const payload: { name: string; pseudo: string; password?: string } = { name: nom, pseudo }
      if (nouveauMotDePasse) payload.password = nouveauMotDePasse
      const misAJour = await modifierUtilisateur(vendeur.id, payload)
      mettreAJourVendeur(misAJour)
      setNouveauMotDePasse('')
      showToast('Compte mis à jour.', 'success')
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    } finally {
      setEnvoiCompte(false)
    }
  }

  async function handleEnregistrerWhatsapp(e: FormEvent) {
    e.preventDefault()
    setEnvoiWhatsapp(true)
    try {
      await modifierParametre('numero_whatsapp', numeroWhatsapp)
      showToast('Numéro WhatsApp mis à jour.', 'success')
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    } finally {
      setEnvoiWhatsapp(false)
    }
  }

  async function handleEnregistrerMobileMoney(e: FormEvent) {
    e.preventDefault()
    setEnvoiMobileMoney(true)
    try {
      await Promise.all([
        modifierParametre('numero_orange_money', numeroOrangeMoney),
        modifierParametre('numero_moov_money', numeroMoovMoney),
        modifierParametre('numero_wave', numeroWave),
      ])
      showToast('Numéros Mobile Money mis à jour.', 'success')
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    } finally {
      setEnvoiMobileMoney(false)
    }
  }

  async function handleAjouterUtilisateur(e: FormEvent) {
    e.preventDefault()
    if (!nouveauNom.trim() || !nouveauPseudo.trim() || !nouveauMotDePasseUtilisateur) {
      showToast('Remplis tous les champs.', 'error')
      return
    }
    setEnvoiUtilisateur(true)
    try {
      const utilisateur = await creerUtilisateur({
        name: nouveauNom.trim(),
        pseudo: nouveauPseudo.trim(),
        password: nouveauMotDePasseUtilisateur,
      })
      setUtilisateurs((prev) => [...prev, utilisateur])
      setNouveauNom('')
      setNouveauPseudo('')
      setNouveauMotDePasseUtilisateur('')
      showToast('Utilisateur créé.', 'success')
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    } finally {
      setEnvoiUtilisateur(false)
    }
  }

  async function handleSupprimerUtilisateur(utilisateur: Utilisateur) {
    if (!confirm(`Supprimer l'accès de "${utilisateur.name}" ?`)) return
    try {
      await supprimerUtilisateur(utilisateur.id)
      setUtilisateurs((prev) => prev.filter((u) => u.id !== utilisateur.id))
      showToast('Utilisateur supprimé.', 'success')
    } catch (err) {
      showToast(normalizeError(err).message, 'error')
    }
  }

  if (chargement) {
    return (
      <LayoutVendeur titre="Paramètres">
        <Spinner label="Chargement..." />
      </LayoutVendeur>
    )
  }

  if (erreur) {
    return (
      <LayoutVendeur titre="Paramètres">
        <EtatErreur message={erreur} onReessayer={charger} />
      </LayoutVendeur>
    )
  }

  return (
    <LayoutVendeur titre="Paramètres">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
          <h3 className="mb-4 text-label-md font-bold text-on-surface">Mon compte</h3>
          <form onSubmit={handleEnregistrerCompte} className="space-y-3">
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
              <label className="mb-1 block text-label-sm text-on-surface-variant">Pseudo</label>
              <input
                value={pseudo}
                onChange={(e) => setPseudo(e.target.value)}
                required
                className="w-full rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-label-sm text-on-surface-variant">
                Nouveau mot de passe
              </label>
              <input
                type="password"
                value={nouveauMotDePasse}
                onChange={(e) => setNouveauMotDePasse(e.target.value)}
                placeholder="Laisser vide pour ne pas changer"
                className="w-full rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
              />
            </div>
            <button
              type="submit"
              disabled={envoiCompte}
              className="h-11 w-full rounded-lg bg-primary text-label-md text-on-primary shadow-md disabled:opacity-60"
            >
              {envoiCompte ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </form>
        </section>

        <section className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
          <h3 className="mb-1 text-label-md font-bold text-on-surface">Numéro WhatsApp</h3>
          <p className="mb-4 text-body-sm text-on-surface-variant">
            Utilisé pour le bouton de contact et le lien de commande des acheteurs. Format
            international sans "+", ex: 22670000000.
          </p>
          <form onSubmit={handleEnregistrerWhatsapp} className="flex gap-2">
            <input
              value={numeroWhatsapp}
              onChange={(e) => setNumeroWhatsapp(e.target.value)}
              placeholder="22670000000"
              className="w-full rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={envoiWhatsapp}
              className="whitespace-nowrap rounded-lg bg-primary px-4 text-label-sm text-on-primary disabled:opacity-60"
            >
              Enregistrer
            </button>
          </form>
        </section>
      </div>

      <section className="mt-6 rounded-xl bg-surface-container-lowest p-5 shadow-sm">
        <h3 className="mb-1 text-label-md font-bold text-on-surface">Moyens de paiement Mobile Money</h3>
        <p className="mb-4 text-body-sm text-on-surface-variant">
          Affichés à l'acheteur après sa commande, et insérés automatiquement (avec le bon
          montant) dans le message WhatsApp. Laisse vide un champ que tu n'utilises pas.
        </p>
        <form onSubmit={handleEnregistrerMobileMoney} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-label-sm text-on-surface-variant">Orange Money</label>
            <input
              value={numeroOrangeMoney}
              onChange={(e) => setNumeroOrangeMoney(e.target.value)}
              placeholder="70000000"
              className="w-full rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="mb-1 block text-label-sm text-on-surface-variant">Moov Money</label>
            <input
              value={numeroMoovMoney}
              onChange={(e) => setNumeroMoovMoney(e.target.value)}
              placeholder="70000000"
              className="w-full rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="mb-1 block text-label-sm text-on-surface-variant">Wave</label>
            <input
              value={numeroWave}
              onChange={(e) => setNumeroWave(e.target.value)}
              placeholder="70000000"
              className="w-full rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
            />
          </div>
          <button
            type="submit"
            disabled={envoiMobileMoney}
            className="h-11 rounded-lg bg-primary px-4 text-label-md text-on-primary shadow-md disabled:opacity-60 sm:col-span-3"
          >
            {envoiMobileMoney ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </form>
      </section>

      <section className="mt-6 rounded-xl bg-surface-container-lowest p-5 shadow-sm">
        <h3 className="mb-4 text-label-md font-bold text-on-surface">Utilisateurs</h3>

        <div className="mb-4 divide-y divide-outline-variant">
          {utilisateurs.map((utilisateur) => (
            <div key={utilisateur.id} className="flex items-center justify-between py-3">
              <div>
                <p className="font-semibold text-on-surface">{utilisateur.name}</p>
                <p className="text-body-sm text-on-surface-variant">@{utilisateur.pseudo}</p>
              </div>
              {vendeur?.id !== utilisateur.id && (
                <button
                  onClick={() => handleSupprimerUtilisateur(utilisateur)}
                  className="rounded-lg p-2 text-error transition-colors hover:bg-error-container/20"
                  aria-label={`Supprimer ${utilisateur.name}`}
                >
                  <span className="material-symbols-outlined text-lg">delete</span>
                </button>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={handleAjouterUtilisateur}
          className="flex flex-col gap-3 rounded-lg bg-surface-container-low p-4 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label className="mb-1 block text-label-sm text-on-surface-variant">Nom</label>
            <input
              value={nouveauNom}
              onChange={(e) => setNouveauNom(e.target.value)}
              className="w-full rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
            />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-label-sm text-on-surface-variant">Pseudo</label>
            <input
              value={nouveauPseudo}
              onChange={(e) => setNouveauPseudo(e.target.value)}
              className="w-full rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
            />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-label-sm text-on-surface-variant">Mot de passe</label>
            <input
              type="password"
              value={nouveauMotDePasseUtilisateur}
              onChange={(e) => setNouveauMotDePasseUtilisateur(e.target.value)}
              className="w-full rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary"
            />
          </div>
          <button
            type="submit"
            disabled={envoiUtilisateur}
            className="h-11 rounded-lg bg-primary px-4 text-label-sm text-on-primary disabled:opacity-60"
          >
            Ajouter
          </button>
        </form>
      </section>

      <section className="mt-6 rounded-xl bg-surface-container-lowest p-5 shadow-sm">
        <h3 className="mb-1 text-label-md font-bold text-on-surface">Journal d'activité</h3>
        <p className="mb-4 text-body-sm text-on-surface-variant">
          Qui a fait quoi, utile puisque tous les comptes ont les mêmes droits.
        </p>
        {activites.length === 0 ? (
          <p className="py-6 text-center text-body-sm text-on-surface-variant">
            Aucune activité enregistrée pour le moment.
          </p>
        ) : (
          <div className="divide-y divide-outline-variant">
            {activites.map((activite) => (
              <div key={activite.id} className="flex items-start gap-3 py-3">
                <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-primary" />
                <div className="flex-1">
                  <p className="text-body-sm text-on-surface">
                    <span className="font-semibold">
                      {activite.utilisateur?.name ?? 'Utilisateur supprimé'}
                    </span>{' '}
                    {activite.description}
                  </p>
                  <p className="text-label-sm text-on-surface-variant">
                    {new Date(activite.created_at).toLocaleString('fr-FR')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </LayoutVendeur>
  )
}