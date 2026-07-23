import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // En prod, on pourrait envoyer ça à un service de suivi d'erreurs.
    console.error('Erreur non gérée :', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-md bg-background px-lg text-center">
          <span className="material-symbols-outlined text-5xl text-primary">error</span>
          <h1 className="text-headline-sm text-on-surface">Oups, quelque chose s'est mal passé</h1>
          <p className="text-body-md text-on-surface-variant">
            Une erreur inattendue est survenue. Réessaie, ou reviens à l'accueil.
          </p>
          <button
            onClick={() => window.location.assign('/')}
            className="mt-sm h-12 rounded-xl bg-primary px-lg font-semibold text-on-primary active:scale-95 transition-transform"
          >
            Retour à l'accueil
          </button>
        </div>
      )
    }

    return this.props.children
  }
}