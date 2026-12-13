import { Alert, Button, Card, CardContent, Chip, Collapse, Divider, TextField, Typography } from '@mui/material'
import { getErrorMessage } from '../../../shared/lib/errors'
import { useSimpleForm } from '../../../shared/lib/useSimpleForm'
import { useToast } from '../../../shared/ui/ToastProvider'
import { useCategories } from '../../../entities/category/model/CategoriesContext'
import type { Category } from '../../../entities/category/model/types'
import { validateCategoryName } from '../model/validation'
import type { CategoryFormValues } from '../model/validation'

/** Управление категориями. Показывается только администратору; backend дополнительно проверяет права (403). */
export function CategoryManager() {
  const { categories, addCategory, removeCategory } = useCategories()
  const toast = useToast()

  const form = useSimpleForm<CategoryFormValues>(
    { name: '' },
    validateCategoryName,
    async (values) => {
      await addCategory(values.name.trim())
      toast('Категория добавлена')
    },
    { resetOnSuccess: true },
  )

  const handleDelete = async (category: Category) => {
    try {
      await removeCategory(category.id)
      toast(`Категория «${category.name}» удалена`, 'info')
    } catch (e) {
      toast(getErrorMessage(e), 'error') // например: «Нельзя удалить категорию: в ней 4 рецепт(ов)»
    }
  }

  return (
    <Card className="settings-card">
      <CardContent>
        <Typography variant="h5">Категории (администратор)</Typography>
        <Divider />
        <Typography className="muted category-admin-hint">Удалить можно только категорию, в которой нет рецептов.</Typography>
        <div className="category-row">
          {categories.map((category) => (
            <Chip key={category.id} label={category.name} onDelete={() => void handleDelete(category)} />
          ))}
        </div>
        <form noValidate onSubmit={form.handleSubmit} className="category-admin-form">
          <Collapse in={Boolean(form.submitError)}>
            <Alert severity="error" sx={{ mb: 1 }}>{form.submitError}</Alert>
          </Collapse>
          <div className="category-admin-row">
            <TextField size="small" label="Новая категория" fullWidth {...form.fieldProps('name')} />
            <Button type="submit" variant="contained" disabled={form.submitting}>
              {form.submitting ? 'Добавление…' : 'Добавить'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
