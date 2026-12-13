import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { getErrorMessage } from '../../../shared/lib/errors'
import type { LoadStatus } from '../../../shared/lib/types'
import { useAuth } from '../../../entities/session/model/AuthContext'
import { favoritesApi } from '../api/favoritesApi'

type FavoritesContextValue = {
  ids: number[]
  status: LoadStatus
  error: string | null
  reload: () => void
  isFavorite: (recipeId: number) => boolean
  /** Добавляет или убирает рецепт. При ошибке сервера возвращает прежнее состояние и бросает ошибку. */
  toggle: (recipeId: number) => Promise<void>
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null)

/** Избранное текущего пользователя хранится на сервере (PostgreSQL). */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const [ids, setIds] = useState<number[]>([])
  const [status, setStatus] = useState<LoadStatus>('success')
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (id: number | null) => {
    if (id === null) {
      setIds([])
      setStatus('success')
      setError(null)
      return
    }
    setStatus('loading')
    setError(null)
    try {
      setIds(await favoritesApi.list(id))
      setStatus('success')
    } catch (e) {
      setIds([])
      setError(getErrorMessage(e))
      setStatus('error')
    }
  }, [])

  // Вход, выход или смена пользователя: загружаем его избранное (или очищаем список)
  useEffect(() => {
    void load(userId)
  }, [load, userId])

  const toggle = useCallback(
    async (recipeId: number) => {
      if (userId === null) return
      const wasFavorite = ids.includes(recipeId)
      // Оптимистичное обновление: интерфейс реагирует сразу, при ошибке состояние откатывается
      setIds((prev) => (wasFavorite ? prev.filter((id) => id !== recipeId) : [...prev, recipeId]))
      try {
        if (wasFavorite) await favoritesApi.remove(userId, recipeId)
        else await favoritesApi.add(userId, recipeId)
      } catch (e) {
        setIds((prev) => (wasFavorite ? [...prev, recipeId] : prev.filter((id) => id !== recipeId)))
        throw e
      }
    },
    [ids, userId],
  )

  const value = useMemo<FavoritesContextValue>(
    () => ({
      ids,
      status,
      error,
      reload: () => void load(userId),
      isFavorite: (recipeId) => ids.includes(recipeId),
      toggle,
    }),
    [ids, status, error, load, userId, toggle],
  )
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavorites нужно использовать внутри FavoritesProvider')
  return ctx
}
