// frontend/src/shared/types/pagination.ts

export interface PaginatedResponse<T> {
  data: T[]
  current_page: number
  last_page: number
  total: number
}