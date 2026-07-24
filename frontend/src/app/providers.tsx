// frontend/src/app/providers.tsx

import type { ReactNode } from 'react'
import { ErrorBoundary } from '../shared/components/ErrorBoundary'
import { ToastProvider } from '../shared/components/ToastContext'
import { AuthProvider } from '../features/auth/AuthContext'
import { CartProvider } from '../features/panier/CartContext'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>{children}</CartProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  )
}