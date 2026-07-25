// frontend/src/features/vendeur/utils.ts

/**
 * Produit cartésien de plusieurs tableaux.
 * Ex: [[Rouge,Bleu], [S,M]] -> [[Rouge,S],[Rouge,M],[Bleu,S],[Bleu,M]]
 */
export function produitCartesien<T>(tableaux: T[][]): T[][] {
  return tableaux.reduce<T[][]>(
    (acc, tableau) => acc.flatMap((combo) => tableau.map((valeur) => [...combo, valeur])),
    [[]],
  )
}