import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { getErrorMessage } from '../../../shared/lib/errors'
import type { LoadStatus } from '../../../shared/lib/types'
import { categoriesApi } from '../api/categoriesApi'
import type { Category } from './types'

type CategoriesContextValue = {
  categories: Category[]
  status: LoadStatus
  error: string | null
  reload: () => void
  addCategory: (name: string) => Promise<void>
  removeCategory: (id: number) => Promise<void>
}

const CategoriesContext = createContext<CategoriesContextValue | null>(null)

/** Список категорий из API: используется в фильтрах, форме рецепта и разделе администратора. */
export function CategoriesProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>([])
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setStatus('loading')
    setError(null)
    try {
      setCategories(await categoriesApi.list())
      setStatus('success')
    } catch (e) {
      setError(getErrorMessage(e))
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const addCategory = useCallback(async (name: string) => {
    const created = await categoriesApi.create(name)
    setCategories((prev) => [...prev, created])
  }, [])

  const removeCategory = useCallback(async (id: number) => {
    await categoriesApi.remove(id)
    setCategories((prev) => prev.filter((c) => c.id !== id))
  }, [])

  const value = useMemo<CategoriesContextValue>(
    () => ({ categories, status, error, reload: () => void load(), addCategory, removeCategory }),
    [categories, status, error, load, addCategory, removeCategory],
  )
  return <CategoriesContext.Provider value={value}>{children}</CategoriesContext.Provider>
}

export function useCategories(): CategoriesContextValue {
  const ctx = useContext(CategoriesContext)
  if (!ctx) throw new Error('useCategories нужно использовать внутри CategoriesProvider')
  return ctx
}
