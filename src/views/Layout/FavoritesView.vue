<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useFavoritesStore } from '@/stores/favorites'
import { getFoodsById } from '@/apis/getFoodsInfo'
import FoodsCard from '@/views/Layout/components/FoodsCard.vue'
// 🔥 1. 引入本地数据源
import { foodsList } from '@/utils/foodsList'

const router = useRouter()
const favStore = useFavoritesStore()
const { favorites } = storeToRefs(favStore)

const currentPage = ref(1)
const pageSize = ref(12)
const isLoading = ref(false)
const displayFoods = ref([])

const totalCount = computed(() => favorites.value.length)

const currentPageIds = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return favorites.value.slice(start, end)
})

// --- 🔥 2. 核心修复：混合数据源加载逻辑 ---
const fetchCurrentPageDetails = async () => {
  // 如果当前页没有 ID，直接清空并返回，防止空数组导致的意外
  if (!currentPageIds.value || currentPageIds.value.length === 0) {
    displayFoods.value = []
    return
  }

  isLoading.value = true

  try {
    const promises = currentPageIds.value.map(async (id) => {
      // 🟢 步骤 A: 先在本地数据里找
      // 增加 item && 判断，确保本地数据源异常时不会崩
      const localFood =
        foodsList && foodsList.find((item) => item && String(item.id) === String(id))

      if (localFood) {
        // 如果找到了，直接返回本地数据，不用发请求！
        return localFood
      }

      // 🔵 步骤 B: 本地没找到，再去请求后端 API
      try {
        const res = await getFoodsById({ foodId: id })

        // 🛡️ 防御性检查：确保后端返回了有效的数据结构
        // 如果 res.data.data 是 undefined，这里会直接返回 null，而不是 undefined
        if (res && res.data && res.data.data) {
          return res.data.data
        }

        console.warn(`API 返回数据异常，ID: ${id}`, res)
        return null // 显式返回 null
      } catch (err) {
        console.warn(`无法加载食物 ID: ${id}`, err)
        return null // 失败返回 null
      }
    })

    const results = await Promise.all(promises)

    // 🔥 核心修复点：使用 Boolean 过滤器
    // 它可以同时过滤掉 null、undefined 和 false
    // 之前报错就是因为 undefined 混进去了，而 filter(item => item !== null) 拦不住 undefined
    displayFoods.value = results.filter(Boolean)
  } catch (error) {
    console.error('加载收藏详情失败', error)
  } finally {
    isLoading.value = false
  }
}

watch(
  [currentPage, currentPageIds],
  () => {
    fetchCurrentPageDetails()
  },
  { immediate: true },
)

watch(totalCount, (newCount) => {
  const maxPage = Math.ceil(newCount / pageSize.value)
  if (currentPage.value > maxPage && maxPage > 0) {
    currentPage.value = maxPage
  } else {
    fetchCurrentPageDetails()
  }
})

const handleCurrentChange = (val) => {
  currentPage.value = val
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const goDetail = (id) => {
  router.push({ path: '/detail', query: { id } })
}

const goSearch = () => {
  router.push('/searchresult')
}

onMounted(() => {
  if (!favStore.isLoaded) {
    favStore.initFavorites()
  }
})
</script>

<template>
  <div class="favorites-page">
    <div class="header-dashboard">
      <div class="info-content">
        <span class="label">我的收藏夹</span>
        <h1 class="title">健康饮食清单</h1>
        <div class="stats">
          已收藏 <span class="num">{{ totalCount }}</span> 款食物
        </div>
      </div>

      <div class="pagination-box" v-if="totalCount > 0">
        <el-pagination
          background
          layout="prev, pager, next"
          :total="totalCount"
          :page-size="pageSize"
          v-model:current-page="currentPage"
          @current-change="handleCurrentChange"
          prev-text="<"
          next-text=">"
        />
      </div>
    </div>

    <div v-if="isLoading" class="grid-container">
      <div v-for="n in 6" :key="n" class="skeleton-card">
        <el-skeleton animated>
          <template #template>
            <el-skeleton-item
              variant="image"
              style="width: 100%; height: 160px; border-radius: 12px"
            />
            <div style="padding: 10px">
              <el-skeleton-item variant="text" style="width: 60%" />
            </div>
          </template>
        </el-skeleton>
      </div>
    </div>

    <div v-else class="grid-container fade-in-up">
      <el-empty
        v-if="totalCount === 0"
        description="暂无收藏，快去探索健康美食吧！"
        class="empty-state"
      >
        <el-button type="primary" class="go-search-btn" @click="goSearch">去发现美食</el-button>
      </el-empty>

      <div
        class="food-card-wrapper"
        v-for="food in displayFoods"
        :key="food.id || food.foodId"
        @click="goDetail(food.foodId ?? food.id)"
      >
        <FoodsCard :food="food" />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.favorites-page {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  padding-bottom: 120px;
  min-height: 100vh;
}
.header-dashboard {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 24px;
  padding: 24px 40px;
  margin-bottom: 40px;
  margin-top: 80px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
  .info-content {
    display: flex;
    flex-direction: column;
    gap: 4px;
    .label {
      font-size: 12px;
      color: #999;
      letter-spacing: 1px;
      font-weight: 600;
    }
    .title {
      font-family: 'Xingshu', sans-serif;
      font-size: 36px;
      color: #2c3e50;
      margin: 0;
      line-height: 1.2;
    }
    .stats {
      font-size: 14px;
      color: #666;
      margin-top: 4px;
      .num {
        color: #ff4d4f;
        font-weight: 700;
        font-size: 18px;
        margin: 0 4px;
      }
    }
  }
  .pagination-box {
    :deep(.el-pagination.is-background .el-pager li:not(.is-disabled).is-active) {
      background-color: #ff4d4f;
    }
    :deep(.el-pagination.is-background .btn-prev),
    :deep(.el-pagination.is-background .btn-next),
    :deep(.el-pagination.is-background .el-pager li) {
      border-radius: 8px;
      background-color: #fff;
      border: 1px solid #eee;
      &:hover {
        color: #ff4d4f;
        background-color: #fff1f0;
      }
    }
  }
}
.grid-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 24px;
  width: 100%;
}
.skeleton-card {
  border-radius: 20px;
  background: #fff;
  padding: 12px;
  border: 1px solid #f0f0f0;
}
.food-card-wrapper {
  background: #fff;
  border-radius: 20px;
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(0, 0, 0, 0.02);
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 15px 30px rgba(0, 0, 0, 0.1);
    border-color: rgba(255, 77, 79, 0.2);
  }
}
.fade-in-up {
  animation: fadeInUp 0.6s ease-out;
}
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.empty-state {
  grid-column: 1 / -1;
  padding: 60px 0;
}
.go-search-btn {
  background: #ff4d4f;
  border-color: #ff4d4f;
  &:hover {
    background: #ff7875;
    border-color: #ff7875;
  }
}
/* FavoritesView.vue - 底部新增 */

@media (max-width: 768px) {
  .favorites-page {
    padding: 10px !important;
    padding-bottom: 100px !important;
  }

  /* 1. 顶部面板 */
  .header-dashboard {
    margin-top: 10px !important; /* 避开顶部导航 */
    padding: 20px !important;
    flex-direction: column;
    align-items: flex-start;

    .title {
      font-size: 26px !important;
    }

    .pagination-box {
      width: 100%;
      display: flex;
      justify-content: center;
      margin-top: 15px;
    }
  }

  /* 2. 双列瀑布流 */
  .grid-container {
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 10px !important;
  }

  /* 3. 空状态适配 */
  .empty-state {
    padding: 40px 0;

    :deep(.el-empty__image) {
      width: 120px; /* 图片缩小 */
    }
    :deep(.el-empty__description) {
      margin-top: 10px;
    }
  }
}
</style>
