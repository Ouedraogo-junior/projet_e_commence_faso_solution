// frontend/src/shared/components/EtatErreur.tsx

export function EtatErreur({ message, onReessayer }: { message: string; onReessayer: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <span className="material-symbols-outlined text-4xl text-on-surface-variant">
        wifi_off
      </span>
      <p className="max-w-xs text-body-md text-on-surface-variant">{message}</p>
      <button
        onClick={onReessayer}
        className="rounded-xl bg-primary px-6 py-2 text-label-md text-on-primary active:scale-95 transition-transform"
      >
        Réessayer
      </button>
    </div>
  )
}