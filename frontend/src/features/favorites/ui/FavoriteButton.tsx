import { useState } from 'react'
import { Button, IconButton } from '@mui/material'
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded'
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded'
import { getErrorMessage } from '../../../shared/lib/errors'
import { useToast } from '../../../shared/ui/ToastProvider'
import { useRequireAuth } from '../../../entities/session/model/useRequireAuth'
import { useFavorites } from '../model/FavoritesContext'

type Props = {
  recipeId: number
  /** icon — компактная кнопка для карточки, button — с подписью для страницы рецепта */
  variant?: 'icon' | 'button'
}

export function FavoriteButton({ recipeId, variant = 'icon' }: Props) {
  const { isFavorite, toggle } = useFavorites()
  const toast = useToast()
  const requireAuth = useRequireAuth()
  const [pending, setPending] = useState(false)
  const active = isFavorite(recipeId)

  const handleClick = () =>
    requireAuth(() => {
      const wasActive = active
      setPending(true)
      toggle(recipeId)
        .then(() => toast(wasActive ? 'Удалено из избранного' : 'Добавлено в избранное', 'info'))
        .catch((e: unknown) => toast(getErrorMessage(e), 'error'))
        .finally(() => setPending(false))
    })

  const icon = active ? <FavoriteRoundedIcon /> : <FavoriteBorderRoundedIcon />
  const className = active ? 'fav-btn active' : 'fav-btn'

  if (variant === 'button') {
    return (
      <Button
        variant={active ? 'outlined' : 'contained'}
        startIcon={icon}
        onClick={handleClick}
        disabled={pending}
        className={className}
        aria-pressed={active}
      >
        {active ? 'В избранном' : 'Сохранить в избранное'}
      </Button>
    )
  }

  return (
    <IconButton
      size="small"
      onClick={handleClick}
      disabled={pending}
      className={className}
      aria-pressed={active}
      aria-label={active ? 'Убрать из избранного' : 'Добавить в избранное'}
    >
      {icon}
    </IconButton>
  )
}
