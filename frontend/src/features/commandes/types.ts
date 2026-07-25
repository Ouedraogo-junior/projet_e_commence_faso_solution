// frontend/src/features/commandes/types.ts

import type { Variante } from '../catalogue/types'

export interface CommandeLigne {
  id: number
  commande_id: number
  variante_id: number
  quantite: number
  prix_unitaire: string
  montant_ligne: string
  libelle_produit: string
  variante?: Variante
}

export type StatutCommande = 'en_attente' | 'confirmee' | 'expiree' | 'annulee'

export interface Commande {
  id: number
  reference: string
  nom_client: string | null
  telephone_client: string
  localisation: string | null
  montant_sous_total: string
  frais_livraison: string
  montant_total: string
  statut: StatutCommande
  reference_transaction: string | null
  expires_at: string
  confirmed_at: string | null
  created_at: string
  lignes: CommandeLigne[]
}