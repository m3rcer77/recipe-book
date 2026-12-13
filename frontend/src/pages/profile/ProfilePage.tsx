import { useState } from 'react'
import { Avatar, Box, Button, Card, CardContent, Chip, Divider, Stack, Switch, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'
import EditRoundedIcon from '@mui/icons-material/EditRounded'
import BookmarkBorderRoundedIcon from '@mui/icons-material/BookmarkBorderRounded'
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded'
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded'
import { useToast } from '../../shared/ui/ToastProvider'
import { useRecipes } from '../../entities/recipe/model/RecipesContext'
import { useAuth } from '../../entities/session/model/AuthContext'
import { useUser } from '../../entities/user/model/UserContext'
import type { Units } from '../../entities/user/model/UserContext'
import { CategoryManager } from '../../features/category-admin/ui/CategoryManager'
import { LogoutButton } from '../../features/auth/ui/LogoutButton'
import type { ProfileValues } from '../../features/profile-edit/model/validation'
import { useFavorites } from '../../features/favorites/model/FavoritesContext'
import { ProfileEditDialog } from '../../features/profile-edit/ui/ProfileEditDialog'

export function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const { settings, updateSettings } = useUser()
  const { recipes } = useRecipes()
  const { ids } = useFavorites()
  const toast = useToast()
  const [editOpen, setEditOpen] = useState(false)

  if (!user) return null // страница приватная: сюда попадают только после входа

  // Статистика считается по реальным данным из базы
  const savedCount = recipes.filter((r) => ids.includes(r.id)).length
  const myCount = recipes.filter((r) => r.authorId === user.id).length

  // Профиль сохраняется на сервере (PATCH /users/{id}, приватный маршрут)
  const handleSave = async (values: ProfileValues) => {
    await updateProfile({ username: values.username, bio: values.bio })
    setEditOpen(false)
    toast('Профиль обновлён')
  }

  const handleNotifications = (enabled: boolean) => {
    updateSettings({ notifications: enabled })
    toast(enabled ? 'Уведомления включены' : 'Уведомления отключены', 'info')
  }

  const handleUnits = (_: unknown, value: Units | null) => {
    if (value) updateSettings({ units: value })
  }

  return (
    <div className="page profile-page">
      <Box className="profile-top">
        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar className="profile-avatar">{user.username.trim().charAt(0).toUpperCase() || '?'}</Avatar>
          <div>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="h2">{user.username}</Typography>
              {user.isAdmin && <Chip label="Администратор" color="primary" size="small" />}
            </Stack>
            <Typography className="muted">{user.email}</Typography>
            <Typography className="muted">{user.bio || 'Расскажите о себе'}</Typography>
          </div>
        </Stack>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<EditRoundedIcon />} onClick={() => setEditOpen(true)}>Редактировать</Button>
          <LogoutButton variant="outlined" />
        </Stack>
      </Box>

      <div className="stats-grid">
        <Card className="fade-in-up"><CardContent><BookmarkBorderRoundedIcon /><Typography variant="h4">{savedCount}</Typography><Typography className="muted">в избранном</Typography></CardContent></Card>
        <Card className="fade-in-up" style={{ animationDelay: '80ms' }}><CardContent><RestaurantRoundedIcon /><Typography variant="h4">{myCount}</Typography><Typography className="muted">моих рецептов</Typography></CardContent></Card>
        <Card className="fade-in-up" style={{ animationDelay: '160ms' }}><CardContent><MenuBookRoundedIcon /><Typography variant="h4">{recipes.length}</Typography><Typography className="muted">всего рецептов в книге</Typography></CardContent></Card>
      </div>

      {user.isAdmin && <CategoryManager />}

      <Card className="settings-card">
        <CardContent>
          <Typography variant="h5">Настройки</Typography>
          <Divider />
          <Box className="setting-row">
            <div>
              <Typography fontWeight={700}>Уведомления о новых рецептах</Typography>
              <Typography className="muted">Получать подборки раз в неделю</Typography>
            </div>
            <Switch checked={settings.notifications} onChange={(e) => handleNotifications(e.target.checked)} slotProps={{ input: { 'aria-label': 'Уведомления о новых рецептах' } }} />
          </Box>
          <Divider />
          <Box className="setting-row">
            <div>
              <Typography fontWeight={700}>Единицы измерения</Typography>
              <Typography className="muted">{settings.units === 'metric' ? 'Граммы и миллилитры' : 'Чашки и ложки'}</Typography>
            </div>
            <ToggleButtonGroup exclusive size="small" value={settings.units} onChange={handleUnits}>
              <ToggleButton value="metric">г / мл</ToggleButton>
              <ToggleButton value="cups">чашки</ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </CardContent>
      </Card>

      <ProfileEditDialog open={editOpen} initial={{ username: user.username, bio: user.bio ?? '' }} onClose={() => setEditOpen(false)} onSave={handleSave} />
    </div>
  )
}
