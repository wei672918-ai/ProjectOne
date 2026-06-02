import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getFavorites, toggleFavoriteApi } from '@/apis/user'
import { ElMessage } from 'element-plus'

export const useFavoritesStore = defineStore('favorites', () => {
  const favorites = ref([])
  const isLoaded = ref(false)

  const initFavorites = async () => {
    const token = localStorage.getItem('userToken')
    if (!token) return
    try {
      const res = await getFavorites()
      favorites.value = res.data
      isLoaded.value = true
    } catch (error) {
      console.error(error)
    }
  }

  const toggleFavorite = async (food) => {
    // 1. 提取 ID (兼容 id 和 foodId)
    const foodId = food.id || food.foodId

    if (!foodId) {
      ElMessage.error('数据异常，无法收藏')
      return
    }

    try {
      // 2. 乐观更新 UI (为了更快的点击反馈)
      // 注意：这里比较时要转字符串，防止 '123' !== 123
      const index = favorites.value.findIndex((id) => String(id) === String(foodId))

      if (index > -1) {
        favorites.value.splice(index, 1)
        ElMessage.info('已取消收藏')
      } else {
        favorites.value.unshift(foodId)
        ElMessage.success('已加入收藏')
      }

      // 3. 🔥🔥 核心修复：只传 ID 给 API，不要传整个 food 对象
      const res = await toggleFavoriteApi(foodId)

      // 4. 用后端返回的准确列表覆盖，确保数据同步
      if (res.list) {
        favorites.value = res.list
      }
    } catch (error) {
      console.error('收藏失败', error)
      // 如果失败，回滚状态（重新拉取列表）
      initFavorites()
    }
  }

  const isFavorite = (foodId) => {
    // 这里的 favorites 数组里存的应该是 ID 字符串/数字
    return favorites.value.some((id) => String(id) === String(foodId))
  }

  return {
    favorites,
    isLoaded,
    initFavorites,
    toggleFavorite,
    isFavorite,
  }
})
