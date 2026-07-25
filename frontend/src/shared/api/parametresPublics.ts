// frontend/src/shared/api/parametresPublics.ts

import { apiClient } from './client'

export interface ParametresPublics {
  numero_whatsapp: string
  numero_orange_money: string
  numero_moov_money: string
  numero_wave: string
}

export async function obtenirParametresPublics() {
  const { data } = await apiClient.get<ParametresPublics>('/parametres-publics')
  return data
}