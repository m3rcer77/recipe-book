import { apiRequest } from '../../../shared/api/http'
import { authorizedRequest } from '../../../shared/api/authorizedRequest'
import type { Category } from '../model/types'

/** Формат backend */
type CategoryDto = { id: number; name: string; description: string | null }

const toCategory = (dto: CategoryDto): Category => ({ id: dto.id, name: dto.name })

export const categoriesApi = {
  /** Публичный маршрут. */
  async list(): Promise<Category[]> {
    return (await apiRequest<CategoryDto[]>('/categories')).map(toCategory)
  },

  /** Только администратор (иначе 403). */
  async create(name: string): Promise<Category> {
    return toCategory(await authorizedRequest<CategoryDto>('/categories', { method: 'POST', body: { name } }))
  },

  /** Только администратор; 409, если в категории есть рецепты. */
  async remove(id: number): Promise<void> {
    await authorizedRequest<void>(`/categories/${id}`, { method: 'DELETE' })
  },
}
