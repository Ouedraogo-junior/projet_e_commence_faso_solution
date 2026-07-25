// frontend/src/features/auth/AuthContext.tsx

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { getAuthToken, setAuthToken } from '../../shared/api/client'
import { normalizeError } from '../../shared/api/errors'
import { login as apiLogin, logout as apiLogout, moi, type Vendeur } from './api'

interface AuthContextValue {
  vendeur: Vendeur | null
  chargement: boolean
  connecter: (pseudo: string, password: string) => Promise<void>
  deconnecter: () => Promise<void>
  mettreAJourVendeur: (vendeur: Vendeur) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [vendeur, setVendeur] = useState<Vendeur | null>(null)
  const [chargement, setChargement] = useState(true)

  useEffect(() => {
    const token = getAuthToken()
    if (!token) {
      setChargement(false)
      return
    }
    moi()
      .then(setVendeur)
      .catch(() => setAuthToken(null))
      .finally(() => setChargement(false))
  }, [])

  const connecter = async (pseudo: string, password: string) => {
    try {
      const { user, token } = await apiLogin(pseudo, password)
      setAuthToken(token)
      setVendeur(user)
    } catch (error) {
      throw normalizeError(error)
    }
  }

  const deconnecter = async () => {
    try {
      await apiLogout()
    } catch {
      // Même si la requête échoue (session déjà expirée côté serveur), on
      // déconnecte quand même localement — pas d'intérêt à bloquer l'utilisateur.
    } finally {
      setAuthToken(null)
      setVendeur(null)
    }
  }

  const mettreAJourVendeur = (misAJour: Vendeur) => {
    setVendeur(misAJour)
  }

  return (
    <AuthContext.Provider value={{ vendeur, chargement, connecter, deconnecter, mettreAJourVendeur }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error("useAuth doit être utilisé à l'intérieur de <AuthProvider>")
  }
  return ctx
}