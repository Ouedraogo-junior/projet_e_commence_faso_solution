// frontend/src/shared/components/Spinner.tsx

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-on-surface-variant">
      <span className="material-symbols-outlined animate-spin text-3xl text-primary">
        progress_activity
      </span>
      {label && <p className="text-body-sm">{label}</p>}
    </div>
  )
}