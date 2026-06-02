import request from '@/utils/requestUser'

// 获取个人信息
export const getUserProfile = () => {
  return request.get('/profile')
}

// 获取收藏列表
export const getFavorites = () => {
  return request.get('/favorites')
}

// 切换收藏 (添加/删除)
export const toggleFavoriteApi = (foodId) => {
  return request.post('/favorites', { foodId })
}
