// frontend/src/features/catalogue/components/GalerieImages.tsx

import { useRef, useState, type UIEvent } from 'react'
import type { ProduitMedia } from '../types'

export function GalerieImages({ images }: { images: ProduitMedia[] }) {
  const [index, setIndex] = useState(0)
  const conteneurRef = useRef<HTMLDivElement>(null)

  if (images.length === 0) {
    return (
      <div className="flex aspect-square w-full items-center justify-center bg-surface-container-high text-outline md:rounded-2xl">
        <span className="material-symbols-outlined text-6xl">image</span>
      </div>
    )
  }

  function onScroll(e: UIEvent<HTMLDivElement>) {
    const el = e.currentTarget
    const nouvelIndex = Math.round(el.scrollLeft / el.offsetWidth)
    setIndex(nouvelIndex)
  }

  function allerA(i: number) {
    const el = conteneurRef.current
    if (!el) return
    const nouvelIndex = Math.max(0, Math.min(images.length - 1, i))
    el.scrollTo({ left: nouvelIndex * el.offsetWidth, behavior: 'smooth' })
  }

  return (
    <div className="relative aspect-square w-full overflow-hidden bg-surface-container-high md:rounded-2xl">
      <div
        ref={conteneurRef}
        onScroll={onScroll}
        className="hide-scrollbar flex h-full w-full snap-x snap-mandatory overflow-x-auto"
      >
        {images.map((media) => (
          <div key={media.id} className="w-full flex-shrink-0 snap-start">
            {media.type === 'video' ? (
              <video src={media.url} controls className="h-full w-full object-cover" />
            ) : (
              <img src={media.url} alt="" className="h-full w-full object-cover" />
            )}
          </div>
        ))}
      </div>

      {images.length > 1 && (
        <>
          {index > 0 && (
            <button
              onClick={() => allerA(index - 1)}
              className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition-colors hover:bg-black/50"
              aria-label="Image précédente"
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
          )}
          {index < images.length - 1 && (
            <button
              onClick={() => allerA(index + 1)}
              className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition-colors hover:bg-black/50"
              aria-label="Image suivante"
            >
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          )}

          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/20 px-3 py-1 backdrop-blur-md">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => allerA(i)}
                aria-label={`Aller à l'image ${i + 1}`}
                className={`h-2 w-2 rounded-full transition-colors ${
                  i === index ? 'bg-white' : 'bg-white/40'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}