// frontend/src/features/catalogue/types.ts

export interface Categorie {
  id: number
  nom: string
  slug: string
  parent_id: number | null
  ordre: number
  enfants?: Categorie[]
}

export interface ValeurAttribut {
  id: number
  attribut_id: number
  valeur: string
  ordre: number
}

export interface Attribut {
  id: number
  nom: string
  valeurs: ValeurAttribut[]
}

export interface Variante {
  id: number
  produit_id: number
  sku: string | null
  prix: string // Laravel renvoie les decimal en string
  stock: number
  stock_reserve: number
  stock_disponible?: number
  statut: 'actif' | 'inactif'
  valeurs_attributs: ValeurAttribut[]
  libelle?: string
}

export interface ProduitMedia {
  id: number
  produit_id: number
  variante_id: number | null
  type: 'image' | 'video'
  source: 'local' | 'externe'
  url: string
  miniature: string | null
  ordre: number
}

export interface Produit {
  id: number
  nom: string
  slug: string
  description: string | null
  categorie_id: number | null
  categorie?: Categorie
  statut: 'actif' | 'inactif'
  variantes: Variante[]
  images?: ProduitMedia[]
  videos?: ProduitMedia[]
  prix_min: string | null
  prix_max: string | null
}