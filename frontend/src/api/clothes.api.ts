import type { ClothingPresenter, CreateClothingInput, UpdateClothingInput } from '../types'
import { client } from './client'

export function getClothes(categoryId?: number): Promise<ClothingPresenter[]> {
  const query = categoryId !== undefined ? `?categoryId=${categoryId}` : ''
  return client.get<ClothingPresenter[]>(`/api/clothes${query}`)
}

export function getClothing(id: number): Promise<ClothingPresenter> {
  return client.get<ClothingPresenter>(`/api/clothes/${id}`)
}

export function createClothing(input: CreateClothingInput): Promise<ClothingPresenter> {
  return client.post<ClothingPresenter>('/api/clothes', input)
}

export function updateClothing(id: number, input: UpdateClothingInput): Promise<ClothingPresenter> {
  return client.patch<ClothingPresenter>(`/api/clothes/${id}`, input)
}

export function deleteClothing(id: number): Promise<void> {
  return client.delete<void>(`/api/clothes/${id}`)
}
