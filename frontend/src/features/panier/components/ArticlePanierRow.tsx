// frontend/src/features/panier/components/ArticlePanierRow.tsx

import type { ArticlePanier } from '../CartContext'
import { formatPrix } from '../../../shared/utils/format'

interface Props {
  article: ArticlePanier
  onModifierQuantite: (quantite: number) => void
  onRetirer: () => void
}

export function ArticlePanierRow({ article, onModifierQuantite, onRetirer }: Props) {
  return (
    <div className="flex items-center gap-3 border-b border-outline-variant/20 py-4">
      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-surface-container-high">
        {article.image ? (
          <img src={article.image} alt={article.libelle} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-outline">
            <span className="material-symbols-outlined">image</span>
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-label-md text-on-surface">{article.libelle}</p>
        <p className="text-body-sm text-on-surface-variant">{formatPrix(article.prix)}</p>
        <div className="mt-1 flex items-center gap-3">
          <button
            onClick={() => onModifierQuantite(article.quantite - 1)}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-container-high transition-transform active:scale-90"
            aria-label="Diminuer la quantité"
          >
            <span className="material-symbols-outlined text-sm">remove</span>
          </button>
          <span className="w-4 text-center text-label-md">{article.quantite}</span>
          <button
            onClick={() => onModifierQuantite(article.quantite + 1)}
            disabled={article.quantite >= article.stockDisponible}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-container-high transition-transform active:scale-90 disabled:opacity-40"
            aria-label="Augmenter la quantité"
          >
            <span className="material-symbols-outlined text-sm">add</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col items-end gap-2">
        <p className="text-label-md text-primary">{formatPrix(article.prix * article.quantite)}</p>
        <button
          onClick={onRetirer}
          className="text-on-surface-variant transition-colors hover:text-error"
          aria-label="Retirer du panier"
        >
          <span className="material-symbols-outlined text-lg">delete</span>
        </button>
      </div>
    </div>
  )
}