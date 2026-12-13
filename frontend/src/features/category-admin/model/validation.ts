export type CategoryFormValues = { name: string }

export function validateCategoryName(values: CategoryFormValues): Partial<Record<keyof CategoryFormValues, string>> {
  const name = values.name.trim()
  if (!name) return { name: 'Введите название категории' }
  if (name.length > 100) return { name: 'Не более 100 символов' }
  return {}
}
