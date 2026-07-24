// frontend/src/features/catalogue/components/CategorieItem.tsx

import type { Categorie } from '../types'

interface Props {
  categorie: Categorie
  active: boolean
  onClick: () => void
}

export function CategorieItem({ categorie, active, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className="flex min-w-[72px] flex-col items-center gap-2"
      aria-pressed={active}
    >
      <div
        className={`flex h-16 w-16 items-center justify-center rounded-2xl shadow-sm transition-transform active:scale-95 ${
          active ? 'bg-primary text-on-primary shadow-md' : 'bg-surface-container-high text-primary'
        }`}
      >
        <span className="material-symbols-outlined text-3xl">category</span>
      </div>
      <span
        className={`text-label-sm ${active ? 'font-bold text-primary' : 'text-on-surface-variant'}`}
      >
        {categorie.nom}
      </span>
    </button>
  )
}