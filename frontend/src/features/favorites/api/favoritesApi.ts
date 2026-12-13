import { authorizedRequest } from '../../../shared/api/authorizedRequest'

/** Избранное: приватные маршруты, доступны только владельцу (иначе 403). */
export const favoritesApi = {
  /** id избранных рецептов пользователя. */
  async list(userId: number): Promise<number[]> {
    const recipes = await authorizedRequest<{ id: number }[]>(`/users/${userId}/favorites`)
    return recipes.map((recipe) => recipe.id)
  },

  async add(userId: number, recipeId: number): Promise<void> {
    await authorizedRequest<void>(`/users/${userId}/favorites/${recipeId}`, { method: 'PUT' })
  },

  async remove(userId: number, recipeId: number): Promise<void> {
    await authorizedRequest<void>(`/users/${userId}/favorites/${recipeId}`, { method: 'DELETE' })
  },
}
