// frontend/src/features/catalogue/components/SelecteurAttribut.tsx

import type { ValeurAttribut } from '../types'

interface Props {
  nom: string
  valeurs: ValeurAttribut[]
  valeurSelectionnee: number | null
  onSelect: (valeurId: number) => void
}

export function SelecteurAttribut({ nom, valeurs, valeurSelectionnee, onSelect }: Props) {
  return (
    <div className="mb-4">
      <p className="mb-2 text-label-md text-on-surface-variant">{nom}</p>
      <div className="flex flex-wrap gap-2">
        {valeurs.map((valeur) => {
          const actif = valeurSelectionnee === valeur.id
          return (
            <button
              key={valeur.id}
              onClick={() => onSelect(valeur.id)}
              className={`rounded-full border px-4 py-2 text-label-md transition-colors ${
                actif
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-outline-variant text-on-surface hover:border-primary'
              }`}
            >
              {valeur.valeur}
            </button>
          )
        })}
      </div>
    </div>
  )
}