import type { CreateOutfitInput, OutfitPresenter, UpdateOutfitInput } from '../types'
import { client } from './client'

export function getOutfits(): Promise<OutfitPresenter[]> {
  return client.get<OutfitPresenter[]>('/api/outfits')
}

export function getOutfit(id: number): Promise<OutfitPresenter> {
  return client.get<OutfitPresenter>(`/api/outfits/${id}`)
}

export function createOutfit(input: CreateOutfitInput): Promise<OutfitPresenter> {
  return client.post<OutfitPresenter>('/api/outfits', input)
}

export function updateOutfit(id: number, input: UpdateOutfitInput): Promise<OutfitPresenter> {
  return client.patch<OutfitPresenter>(`/api/outfits/${id}`, input)
}

export function deleteOutfit(id: number): Promise<void> {
  return client.delete<void>(`/api/outfits/${id}`)
}
