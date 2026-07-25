// frontend/src/shared/components/ScrollToTop.tsx

import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * React Router ne réinitialise pas le défilement entre les pages (contrairement
 * à la navigation classique d'un navigateur). Ce composant, monté une fois dans
 * le routeur, force un retour en haut de page à chaque changement de route.
 */
export function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}