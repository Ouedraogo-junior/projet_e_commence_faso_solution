// frontend/src/features/vendeur/api.ts

import { apiClient } from '../../shared/api/client'
import type { PaginatedResponse } from '../../shared/types/pagination'
import type { Produit, Categorie, Attribut, ValeurAttribut } from '../catalogue/types'
import type { Commande } from '../commandes/types'

export interface VarianteAEnvoyer {
  sku?: string
  prix: number
  stock: number
  valeurs_attributs?: number[]
}

export interface ProduitPayload {
  nom: string
  description?: string
  categorie_id?: number | null
  statut?: 'actif' | 'inactif'
  variantes?: VarianteAEnvoyer[]
}

export async function creerProduitVendeur(payload: ProduitPayload) {
  const { data } = await apiClient.post<Produit>('/produits', payload)
  return data
}

export async function modifierProduitVendeur(id: number, payload: Partial<ProduitPayload>) {
  const { data } = await apiClient.put<Produit>(`/produits/${id}`, payload)
  return data
}

export async function supprimerProduitVendeur(id: number) {
  await apiClient.delete(`/produits/${id}`)
}

export async function ajouterVariante(produitId: number, payload: VarianteAEnvoyer) {
  const { data } = await apiClient.post(`/produits/${produitId}/variantes`, payload)
  return data
}

export async function modifierVariante(
  varianteId: number,
  payload: Partial<VarianteAEnvoyer> & { statut?: 'actif' | 'inactif' },
) {
  const { data } = await apiClient.put(`/variantes/${varianteId}`, payload)
  return data
}

export async function supprimerVariante(varianteId: number) {
  await apiClient.delete(`/variantes/${varianteId}`)
}

export async function creerCategorie(nom: string) {
  const { data } = await apiClient.post<Categorie>('/categories', { nom })
  return data
}

export async function listerAttributsVendeur() {
  const { data } = await apiClient.get<Attribut[]>('/attributs')
  return data
}

export async function creerAttribut(nom: string) {
  const { data } = await apiClient.post<Attribut>('/attributs', { nom })
  return data
}

export async function ajouterValeurAttribut(attributId: number, valeur: string) {
  const { data } = await apiClient.post<ValeurAttribut>(`/attributs/${attributId}/valeurs`, {
    valeur,
  })
  return data
}

export async function ajouterMediaFichier(
  produitId: number,
  fichier: File,
  type: 'image' | 'video' = 'image',
) {
  const formData = new FormData()
  formData.append('type', type)
  formData.append('fichier', fichier)
  const { data } = await apiClient.post(`/produits/${produitId}/medias`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function supprimerMedia(mediaId: number) {
  await apiClient.delete(`/medias/${mediaId}`)
}

// --- Paramètres ---
export interface Parametre {
  id: number
  cle: string
  valeur: string
}

export async function listerParametres() {
  const { data } = await apiClient.get<Parametre[]>('/parametres')
  return data
}

export async function modifierParametre(cle: string, valeur: string) {
  const { data } = await apiClient.put<{ cle: string; valeur: string }>(`/parametres/${cle}`, {
    valeur,
  })
  return data
}

// --- Utilisateurs ---
export interface Utilisateur {
  id: number
  name: string
  pseudo: string
}

export interface UtilisateurPayload {
  name: string
  pseudo: string
  password: string
}

export async function listerUtilisateurs() {
  const { data } = await apiClient.get<Utilisateur[]>('/utilisateurs')
  return data
}

export async function creerUtilisateur(payload: UtilisateurPayload) {
  const { data } = await apiClient.post<Utilisateur>('/utilisateurs', payload)
  return data
}

export async function modifierUtilisateur(
  id: number,
  payload: Partial<UtilisateurPayload>,
) {
  const { data } = await apiClient.put<Utilisateur>(`/utilisateurs/${id}`, payload)
  return data
}

export async function supprimerUtilisateur(id: number) {
  await apiClient.delete(`/utilisateurs/${id}`)
}

// --- Journal d'activité ---
export interface Activite {
  id: number
  action: string
  description: string
  sujet_type: string | null
  sujet_id: number | null
  created_at: string
  utilisateur: { id: number; name: string } | null
}

export async function listerActivites() {
  const { data } = await apiClient.get<PaginatedResponse<Activite>>('/activites')
  return data
}

// --- Tableau de bord ---
export interface StatistiquesTableauDeBord {
  compteurs: {
    en_attente: number
    confirmee: number
    expiree: number
  }
  dernieres_commandes: Commande[]
}

export async function obtenirStatistiquesTableauDeBord() {
  const { data } = await apiClient.get<StatistiquesTableauDeBord>('/tableau-de-bord')
  return data
}

// --- Rapports ---
export interface RevenusRapport {
  total: string
  nombre_confirmees: number
  nombre_en_attente: number
  nombre_expirees: number
  nombre_annulees: number
}

export interface ProduitVenteRapport {
  variante_id: number
  produit_id: number | null
  libelle: string
  quantite_vendue: number
  revenu: string
}

export interface StockFaibleRapport {
  variante_id: number
  produit_id: number
  libelle: string
  stock_disponible: number
}

export interface Rapport {
  revenus: RevenusRapport
  produits_plus_vendus: ProduitVenteRapport[]
  stock_faible: StockFaibleRapport[]
  seuil_stock_faible: number
}

export async function obtenirRapport(params?: { date_debut?: string; date_fin?: string }) {
  const { data } = await apiClient.get<Rapport>('/rapports', { params })
  return data
}