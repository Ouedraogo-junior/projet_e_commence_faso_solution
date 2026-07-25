// frontend/src/features/catalogue/components/ProduitCard.tsx

import { useRef, useState, type MouseEvent, type UIEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Produit } from '../types'
import { useCart } from '../../panier/CartContext'
import { useToast } from '../../../shared/components/ToastContext'
import { formatPrix } from '../../../shared/utils/format'

export function ProduitCard({ produit }: { produit: Produit }) {
  const navigate = useNavigate()
  const { ajouter } = useCart()
  const { showToast } = useToast()
  const [indexImage, setIndexImage] = useState(0)
  const conteneurRef = useRef<HTMLDivElement>(null)

  const images = produit.images ?? []
  const enStock = produit.variantes.some((v) => (v.stock_disponible ?? 0) > 0)
  const prixAffiche =
    produit.prix_min === produit.prix_max
      ? formatPrix(produit.prix_min)
      : `Dès ${formatPrix(produit.prix_min)}`

  function onScrollImages(e: UIEvent<HTMLDivElement>) {
    const el = e.currentTarget
    const nouvelIndex = Math.round(el.scrollLeft / el.offsetWidth)
    setIndexImage(nouvelIndex)
  }

  function allerAImage(e: MouseEvent, i: number) {
    e.stopPropagation()
    const el = conteneurRef.current
    if (!el) return
    el.scrollTo({ left: i * el.offsetWidth, behavior: 'smooth' })
  }

  function handleAjoutRapide(e: MouseEvent) {
    e.stopPropagation()

    // Une seule variante : on ajoute directement. Sinon, il faut d'abord
    // choisir une option (couleur/taille...) sur la fiche produit.
    if (produit.variantes.length !== 1) {
      navigate(`/produits/${produit.id}`)
      return
    }

    const variante = produit.variantes[0]
    const disponible = variante.stock_disponible ?? 0

    if (disponible <= 0) {
      showToast('Ce produit est en rupture de stock.', 'error')
      return
    }

    ajouter(
      {
        varianteId: variante.id,
        produitId: produit.id,
        libelle: produit.nom,
        prix: parseFloat(variante.prix),
        stockDisponible: disponible,
        image: images[0]?.url,
      },
      1,
    )
    showToast('Ajouté au panier', 'success')
  }

  return (
    <div
      onClick={() => navigate(`/produits/${produit.id}`)}
      className="flex cursor-pointer flex-col overflow-hidden rounded-xl border border-outline-variant/30 bg-surface-container-lowest shadow-[0_4px_20px_rgba(31,41,55,0.06)]"
    >
      <div className="relative h-40 overflow-hidden bg-surface-container-high">
        {images.length > 0 ? (
          <div
            ref={conteneurRef}
            onScroll={onScrollImages}
            className="hide-scrollbar flex h-full w-full snap-x snap-mandatory overflow-x-auto"
          >
            {images.map((media) => (
              <img
                key={media.id}
                src={media.url}
                alt={produit.nom}
                className="h-full w-full flex-shrink-0 snap-start object-cover"
              />
            ))}
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center text-outline">
            <span className="material-symbols-outlined text-4xl">image</span>
          </div>
        )}

        {images.length > 1 && (
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1 rounded-full bg-black/20 px-2 py-1 backdrop-blur-sm">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={(e) => allerAImage(e, i)}
                aria-label={`Image ${i + 1}`}
                className={`h-1.5 w-1.5 rounded-full transition-colors ${
                  i === indexImage ? 'bg-white' : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        )}

        <div
          className={`absolute left-2 top-2 flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold shadow-sm ${
            enStock ? 'bg-green-100 text-green-800' : 'bg-surface-container-high text-on-surface-variant'
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${enStock ? 'bg-green-500' : 'bg-outline'}`} />
          {enStock ? 'En stock' : 'Rupture'}
        </div>
      </div>

      <div className="flex flex-grow flex-col p-3">
        <h4 className="mb-1 line-clamp-1 text-label-md text-on-surface">{produit.nom}</h4>
        {produit.categorie && (
          <p className="mb-2 text-body-sm text-on-surface-variant">{produit.categorie.nom}</p>
        )}
        <div className="mt-auto flex items-center justify-between">
          <span className="text-headline-sm text-primary">{prixAffiche}</span>
          <button
            onClick={handleAjoutRapide}
            disabled={!enStock}
            className="terracotta-gradient flex h-8 w-8 items-center justify-center rounded-lg text-on-primary transition-transform active:scale-95 disabled:opacity-40"
            aria-label="Ajouter au panier"
          >
            <span className="material-symbols-outlined text-lg">add_shopping_cart</span>
          </button>
        </div>
      </div>
    </div>
  )
}