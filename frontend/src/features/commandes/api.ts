// frontend/src/features/commandes/api.ts

import { apiClient } from '../../shared/api/client'
import type { PaginatedResponse } from '../../shared/types/pagination'
import type { Commande, StatutCommande } from './types'

export interface LigneAEnvoyer {
  variante_id: number
  quantite: number
}

export interface CommandePayload {
  lignes: LigneAEnvoyer[]
  nom_client?: string
  telephone_client: string
  localisation?: string
}

export interface CommandeCreeeReponse {
  commande: Commande
  lien_whatsapp: string
}

export async function creerCommande(payload: CommandePayload) {
  const { data } = await apiClient.post<CommandeCreeeReponse>('/commandes', payload)
  return data
}

export async function listerCommandes(params?: { statut?: StatutCommande; page?: number }) {
  const { data } = await apiClient.get<PaginatedResponse<Commande>>('/commandes', { params })
  return data
}

export async function obtenirCommande(id: number) {
  const { data } = await apiClient.get<Commande>(`/commandes/${id}`)
  return data
}

export async function modifierCommande(
  id: number,
  payload: { localisation?: string; frais_livraison?: number },
) {
  const { data } = await apiClient.put<Commande>(`/commandes/${id}`, payload)
  return data
}

export async function confirmerCommande(
  id: number,
  payload?: { reference_transaction?: string; frais_livraison?: number },
) {
  const { data } = await apiClient.post<Commande>(`/commandes/${id}/confirmer`, payload ?? {})
  return data
}

export async function annulerCommande(id: number) {
  const { data } = await apiClient.post<Commande>(`/commandes/${id}/annuler`)
  return data
}