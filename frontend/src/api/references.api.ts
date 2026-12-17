import type { BrandPresenter, CategoryPresenter, ColorPresenter } from '../types'
import { client } from './client'

export function getCategories(): Promise<CategoryPresenter[]> {
  return client.get<CategoryPresenter[]>('/api/categories')
}

export function getBrands(): Promise<BrandPresenter[]> {
  return client.get<BrandPresenter[]>('/api/brands')
}

export function getColors(): Promise<ColorPresenter[]> {
  return client.get<ColorPresenter[]>('/api/colors')
}
