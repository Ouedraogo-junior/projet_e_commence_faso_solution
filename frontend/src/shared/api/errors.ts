import axios from 'axios'

export interface ApiError {
  message: string
  fieldErrors?: Record<string, string[]>
  status?: number
  isAuthError?: boolean
}

/**
 * Convertit n'importe quelle erreur (réseau, validation, serveur...) en un message
 * clair en français, jamais du jargon technique brut renvoyé par le serveur.
 */
export function normalizeError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    // Pas de réponse du tout : serveur injoignable, pas d'internet, timeout...
    if (!error.response) {
      if (error.code === 'ECONNABORTED') {
        return { message: "La connexion est trop lente, réessaie dans un instant." }
      }
      return {
        message: "Impossible de contacter le serveur. Vérifie ta connexion internet.",
      }
    }

    const { status, data } = error.response

    if (status === 422 && data?.errors) {
      return {
        message: data.message ?? 'Certaines informations sont invalides.',
        fieldErrors: data.errors,
        status,
      }
    }

    if (status === 401) {
      return {
        message: 'Ta session a expiré. Reconnecte-toi.',
        status,
        isAuthError: true,
      }
    }

    if (status === 403) {
      return { message: "Tu n'as pas les droits pour effectuer cette action.", status }
    }

    if (status === 404) {
      return { message: "Cet élément est introuvable.", status }
    }

    if (status === 429) {
      return { message: 'Trop de tentatives. Réessaie dans un instant.', status }
    }

    if (status >= 500) {
      return {
        message: "Une erreur est survenue de notre côté. Réessaie dans un instant.",
        status,
      }
    }

    return { message: data?.message ?? 'Une erreur est survenue.', status }
  }

  return { message: 'Une erreur inattendue est survenue.' }
}

/** Aplati les erreurs de validation Laravel en un message unique lisible. */
export function premierMessageChamp(fieldErrors: Record<string, string[]> | undefined): string | null {
  if (!fieldErrors) return null
  const premiereClef = Object.keys(fieldErrors)[0]
  return premiereClef ? fieldErrors[premiereClef][0] : null
}