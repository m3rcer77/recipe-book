import type { AuthUser } from './types'

/** Менять и удалять рецепт может его автор или администратор (те же правила проверяет backend). */
export function canModifyRecipe(user: AuthUser | null, recipe: { authorId: number | null }): boolean {
  if (!user) return false
  return user.isAdmin || recipe.authorId === user.id
}
