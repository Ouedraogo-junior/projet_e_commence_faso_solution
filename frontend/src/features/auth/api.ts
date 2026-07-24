// frontend/src/features/auth/api.ts

import { apiClient } from '../../shared/api/client'

export interface Vendeur {
  id: number
  name: string
  pseudo: string
}

export async function login(pseudo: string, password: string) {
  const { data } = await apiClient.post<{ user: Vendeur; token: string }>('/login', {
    pseudo,
    password,
  })
  return data
}

export async function logout() {
  await apiClient.post('/logout')
}

export async function moi() {
  const { data } = await apiClient.get<Vendeur>('/me')
  return data
}