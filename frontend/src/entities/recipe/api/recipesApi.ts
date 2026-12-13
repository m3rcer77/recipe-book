import { apiRequest } from '../../../shared/api/http'
import { authorizedRequest } from '../../../shared/api/authorizedRequest'
import type { Difficulty, Recipe, RecipeInput } from '../model/types'

/** Формат backend (snake_case), см. schemas/recipe.py */
type RecipeDto = {
  id: number
  title: string
  description: string
  emoji: string
  cooking_time_minutes: number
  difficulty: Difficulty
  calories: number | null
  author_id: number | null
  category: { id: number; name: string }
  ingredients: { ingredient_id: number; name: string; quantity: string }[]
  steps: string[]
}

const toRecipe = (dto: RecipeDto): Recipe => ({
  id: dto.id,
  title: dto.title,
  description: dto.description,
  emoji: dto.emoji,
  categoryId: dto.category.id,
  category: dto.category.name,
  cookingTime: dto.cooking_time_minutes,
  difficulty: dto.difficulty,
  calories: dto.calories,
  authorId: dto.author_id,
  ingredients: dto.ingredients.map((item) => ({ name: item.name, quantity: item.quantity })),
  steps: dto.steps,
})

const toBody = (input: RecipeInput) => ({
  title: input.title,
  description: input.description,
  emoji: input.emoji,
  category_id: input.categoryId,
  cooking_time_minutes: input.cookingTime,
  difficulty: input.difficulty,
  calories: input.calories,
  ingredients: input.ingredients,
  steps: input.steps,
})

const PAGE_SIZE = 100 // максимум, который разрешает backend
const MAX_PAGES = 50

export const recipesApi = {
  /** Публичный маршрут. Загружает все страницы списка. */
  async list(): Promise<Recipe[]> {
    const all: Recipe[] = []
    for (let page = 0; page < MAX_PAGES; page++) {
      const items = await apiRequest<RecipeDto[]>(`/recipes?skip=${page * PAGE_SIZE}&limit=${PAGE_SIZE}`)
      all.push(...items.map(toRecipe))
      if (items.length < PAGE_SIZE) break
    }
    return all
  },

  /** Приватный маршрут: автором становится текущий пользователь. */
  async create(input: RecipeInput): Promise<Recipe> {
    return toRecipe(await authorizedRequest<RecipeDto>('/recipes', { method: 'POST', body: toBody(input) }))
  },

  /** Приватный маршрут: автор рецепта или администратор (иначе 403). */
  async update(id: number, input: RecipeInput): Promise<Recipe> {
    return toRecipe(await authorizedRequest<RecipeDto>(`/recipes/${id}`, { method: 'PATCH', body: toBody(input) }))
  },

  /** Приватный маршрут: автор рецепта или администратор (иначе 403). */
  async remove(id: number): Promise<void> {
    await authorizedRequest<void>(`/recipes/${id}`, { method: 'DELETE' })
  },
}
