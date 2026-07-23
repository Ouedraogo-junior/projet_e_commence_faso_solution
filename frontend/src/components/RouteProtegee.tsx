import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function RouteProtegee({ children }: { children: ReactNode }) {
  const { vendeur, chargement } = useAuth()

  if (chargement) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <span className="material-symbols-outlined animate-spin text-3xl text-primary">
          progress_activity
        </span>
      </div>
    )
  }

  if (!vendeur) {
    return <Navigate to="/vendeur/connexion" replace />
  }

  return children
}