// frontend/src/features/catalogue/components/GalerieImages.tsx

import { useState, type UIEvent } from 'react'
import type { ProduitMedia } from '../types'

export function GalerieImages({ images }: { images: ProduitMedia[] }) {
  const [index, setIndex] = useState(0)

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

  return (
    <div className="relative aspect-square w-full overflow-hidden bg-surface-container-high md:rounded-2xl">
      <div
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
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/20 px-3 py-1 backdrop-blur-md">
          {images.map((_, i) => (
            <div
              key={i}
              className={`h-2 w-2 rounded-full ${i === index ? 'bg-white' : 'bg-white/40'}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}