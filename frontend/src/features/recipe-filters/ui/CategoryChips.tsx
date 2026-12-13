import { Chip } from '@mui/material'
import { ALL } from '../../../shared/config/constants'
import { useCategories } from '../../../entities/category/model/CategoriesContext'
import type { CategoryFilter } from '../../../entities/category/model/types'

type Props = { value: CategoryFilter; onChange: (value: CategoryFilter) => void }

/** Категории берутся из API: новые категории появляются здесь без изменения кода. */
export function CategoryChips({ value, onChange }: Props) {
  const { categories } = useCategories()
  const options: CategoryFilter[] = [ALL, ...categories.map((category) => category.name)]

  return (
    <div className="category-row" role="group" aria-label="Категории">
      {options.map((category) => (
        <Chip
          key={category}
          label={category}
          onClick={() => onChange(category)}
          className={value === category ? 'category-active' : ''}
          aria-pressed={value === category}
        />
      ))}
    </div>
  )
}
