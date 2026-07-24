import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

type ToastVariant = 'success' | 'error' | 'info'

interface ToastMessage {
  id: number
  variant: ToastVariant
  message: string
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

let nextId = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const showToast = useCallback((message: string, variant: ToastVariant = 'info') => {
    const id = ++nextId
    setToasts((prev) => [...prev, { id, variant, message }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4500)
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 z-100 flex flex-col items-center gap-2 px-4 bottom-[calc(var(--hauteur-nav-basse)+1rem)] md:bottom-6">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex w-full max-w-sm items-center gap-2 rounded-xl px-4 py-3 text-label-md text-white shadow-lg ${
              toast.variant === 'error'
                ? 'bg-error'
                : toast.variant === 'success'
                  ? 'bg-[#2E7D32]'
                  : 'bg-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-lg">
              {toast.variant === 'error' ? 'error' : toast.variant === 'success' ? 'check_circle' : 'info'}
            </span>
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error("useToast doit être utilisé à l'intérieur de <ToastProvider>")
  }
  return ctx
}