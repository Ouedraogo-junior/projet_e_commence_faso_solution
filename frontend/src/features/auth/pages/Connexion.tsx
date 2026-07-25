// frontend/src/features/auth/pages/Connexion.tsx

import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'

export default function Connexion() {
  const { connecter } = useAuth()
  const navigate = useNavigate()

  const [pseudo, setPseudo] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [afficherMotDePasse, setAfficherMotDePasse] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErreur(null)
    setEnvoi(true)
    try {
      await connecter(pseudo, motDePasse)
      navigate('/vendeur/tableau-de-bord')
    } catch (err) {
      const e = err as { message?: string }
      setErreur(e.message ?? 'Identifiants incorrects.')
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 opacity-10">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-primary blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-secondary blur-3xl" />
      </div>

      <main className="relative z-10 w-full max-w-md px-4">
        <div className="mb-8 text-center">
          <h1 className="text-headline-md font-extrabold tracking-tight text-primary">
            Faso Solutions
          </h1>
          <p className="mt-1 text-body-md text-on-surface-variant">Espace Vendeur</p>
        </div>

        <div className="rounded-xl border border-white/20 bg-surface-container-lowest/95 p-8 shadow-lg backdrop-blur-md">
          <div className="mb-6">
            <h2 className="mb-1 text-headline-sm text-on-surface">Connexion</h2>
            <p className="text-label-md text-on-surface-variant">
              Entre tes identifiants pour accéder à ta boutique.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="pseudo" className="mb-1 ml-1 block text-label-md text-on-surface-variant">
                Pseudo
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
                  person
                </span>
                <input
                  id="pseudo"
                  value={pseudo}
                  onChange={(e) => setPseudo(e.target.value)}
                  required
                  autoFocus
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-low py-3 pl-10 pr-4 outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary"
                  placeholder="admin"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-1 ml-1 block text-label-md text-on-surface-variant">
                Mot de passe
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
                  lock
                </span>
                <input
                  id="password"
                  type={afficherMotDePasse ? 'text' : 'password'}
                  value={motDePasse}
                  onChange={(e) => setMotDePasse(e.target.value)}
                  required
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-low py-3 pl-10 pr-10 outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setAfficherMotDePasse((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant transition-colors hover:text-primary"
                  aria-label={afficherMotDePasse ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  <span className="material-symbols-outlined">
                    {afficherMotDePasse ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {erreur && <p className="text-body-sm text-error">{erreur}</p>}

            <button
              type="submit"
              disabled={envoi}
              className="terracotta-gradient mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-lg text-on-primary shadow-md transition-all active:scale-95 disabled:opacity-60"
            >
              {envoi ? (
                <span className="material-symbols-outlined animate-spin text-[20px]">
                  progress_activity
                </span>
              ) : (
                <span className="material-symbols-outlined text-[20px]">login</span>
              )}
              <span className="text-label-md">{envoi ? 'Connexion...' : 'Se connecter'}</span>
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}