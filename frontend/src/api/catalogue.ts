import { apiClient } from './client'
import type { Produit, Categorie, PaginatedResponse } from '../types'

export async function listerProduits(params?: {
  categorie_id?: number
  statut?: string
}) {
  const { data } = await apiClient.get<PaginatedResponse<Produit>>('/produits', { params })
  return data
}

export async function obtenirProduit(id: number) {
  const { data } = await apiClient.get<Produit>(`/produits/${id}`)
  return data
}

export async function listerCategories() {
  const { data } = await apiClient.get<Categorie[]>('/categories')
  return data
}