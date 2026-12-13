export const DIFFICULTIES = ['Легко', 'Средне', 'Сложно'] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

export type IngredientItem = {
  name: string
  /** Например: «180 г», «2 зубчика», «по вкусу» */
  quantity: string
}

export type Recipe = {
  id: number
  title: string
  description: string
  emoji: string
  categoryId: number
  /** Название категории */
  category: string
  /** Время приготовления в минутах */
  cookingTime: number
  difficulty: Difficulty
  calories: number | null
  /** id автора; null, если автор удалил аккаунт */
  authorId: number | null
  ingredients: IngredientItem[]
  steps: string[]
}

/** Данные для создания и редактирования рецепта. */
export type RecipeInput = {
  title: string
  description: string
  emoji: string
  categoryId: number
  cookingTime: number
  difficulty: Difficulty
  calories: number
  ingredients: IngredientItem[]
  steps: string[]
}
