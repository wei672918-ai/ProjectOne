<script setup>
import foodsCardSearchResult from './components/foodsCardSearchResult.vue'
// 引入 getFoodsList 用于默认展示
import { getFoodsByKeys, getFoodsList } from '@/apis/getFoodsInfo'
import { ref, onMounted, watch, computed } from 'vue'
import { useRoute } from 'vue-router'
import { router } from '@/router'
// import { Search } from '@element-plus/icons-vue'

const route = useRoute()

// --- 状态管理 ---
const currentPage = ref(1)
const pageSize = ref(20)
const totalCount = ref(0)
const isLoading = ref(true)
const foodsData = ref([])
const foodsCache = ref({})

// 计算当前是否为搜索模式
const isSearchMode = computed(() => !!route.query.keyword)

// 获取数据 (核心逻辑修改)
const getFoodsData = async (pageIndex = 1) => {
  // 1. 缓存检查 (区分搜索和列表的缓存key)
  const cacheKey = `${isSearchMode.value ? 'search_' + route.query.keyword : 'list'}_${pageIndex}`

  if (foodsCache.value[cacheKey]) {
    foodsData.value = foodsCache.value[cacheKey]
    isLoading.value = false
    scrollToTop()
    return
  }

  isLoading.value = true
  try {
    let res
    // 2. 根据模式调用不同接口
    if (isSearchMode.value) {
      // 搜索模式
      res = await getFoodsByKeys({
        keyword: route.query.keyword,
        page: pageIndex,
      })
    } else {
      // 浏览模式 (默认列表)
      res = await getFoodsList({
        page: pageIndex,
        // limit: pageSize.value // 如果后端支持自定义分页大小
      })
    }

    const list = res.data.data.list
    totalCount.value = Number(res.data.data.totalCount)

    // 3. 存入缓存
    foodsCache.value[cacheKey] = list
    foodsData.value = list
    scrollToTop()
  } catch (error) {
    console.error('加载失败:', error)
  } finally {
    isLoading.value = false
  }
}

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  getFoodsData(val)
}

// 监听路由变化 (包括 keyword 变化 和 从无到有)
watch(
  () => [route.query.keyword, route.query.page],
  ([newKw, newPage], [oldKw, oldPage]) => {
    // 如果关键词变了，重置页码和缓存
    if (newKw !== oldKw) {
      foodsCache.value = {}
      currentPage.value = 1
      getFoodsData(1)
    } else if (newPage !== oldPage) {
      // 只是页码变了（比如通过路由跳转页码）
      // getFoodsData(Number(newPage))
    }
  },
)

onMounted(() => {
  const queryPage = Number(route.query.page) || 1
  currentPage.value = queryPage
  getFoodsData(queryPage)
})

const goDetail = (id) => {
  router.push({ path: '/detail', query: { id: id } })
}
</script>

<template>
  <div class="result-page">
    <!-- 1. 顶部仪表盘：根据模式显示不同内容 -->
    <div class="header-dashboard">
      <div class="info-content">
        <template v-if="isSearchMode">
          <span class="label">搜索结果</span>
          <h1 class="title keyword">“{{ route.query.keyword }}”</h1>
          <div class="stats">
            找到 <span class="num">{{ totalCount }}</span> 条相关数据
          </div>
        </template>

        <template v-else>
          <span class="label">食物百科</span>
          <h1 class="title">探索健康美食</h1>
          <div class="stats">
            收录 <span class="num">{{ totalCount }}</span> 种食材数据
          </div>
        </template>
      </div>

      <!-- 分页器 -->
      <div class="pagination-box" v-if="totalCount > 0 && !isLoading">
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

    <!-- 2. 加载骨架屏 -->
    <div v-if="isLoading" class="grid-container">
      <div v-for="n in 10" :key="n" class="skeleton-card">
        <el-skeleton animated>
          <template #template>
            <el-skeleton-item
              variant="image"
              style="width: 100%; height: 160px; border-radius: 12px"
            />
            <div style="padding: 14px">
              <el-skeleton-item variant="h3" style="width: 60%" />
              <el-skeleton-item variant="text" style="margin-top: 8px; width: 40%" />
            </div>
          </template>
        </el-skeleton>
      </div>
    </div>

    <!-- 3. 数据列表 -->
    <div v-else class="grid-container fade-in-up">
      <!-- 空状态 -->
      <el-empty
        v-if="foodsData.length === 0"
        :description="isSearchMode ? '未找到相关食物，换个关键词试试？' : '暂无数据'"
        class="empty-state"
      />

      <div
        class="food-card-wrapper"
        v-for="food in foodsData"
        :key="food.id || food.foodId"
        @click="goDetail(food.foodId ?? food.id)"
      >
        <foodsCardSearchResult :food="food"></foodsCardSearchResult>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.result-page {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  padding-bottom: 120px; /* 底部留白 */
  min-height: 100vh;
}

/* --- 顶部仪表盘 --- */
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
  margin-top: 5px; /* 避开顶部导航 */
  box-shadow:
    0 10px 30px rgba(0, 0, 0, 0.05),
    inset 0 1px 0 rgba(255, 255, 255, 0.5);

  .info-content {
    display: flex;
    flex-direction: column;
    gap: 6px;

    .label {
      font-size: 12px;
      color: #999;
      letter-spacing: 1px;
      text-transform: uppercase;
      font-weight: 600;
    }

    .title {
      font-family: 'Xingshu', sans-serif;
      font-size: 36px;
      color: #2c3e50;
      margin: 0;
      line-height: 1.2;

      &.keyword {
        color: #0e874d; /* 关键词用绿色高亮 */
      }
    }

    .stats {
      font-size: 14px;
      color: #666;
      .num {
        color: #0e874d;
        font-weight: 700;
        font-size: 16px;
        margin: 0 4px;
      }
    }
  }

  .pagination-box {
    :deep(.el-pagination.is-background .el-pager li:not(.is-disabled).is-active) {
      background-color: #0e874d;
    }
    :deep(.el-pagination.is-background .btn-prev),
    :deep(.el-pagination.is-background .btn-next),
    :deep(.el-pagination.is-background .el-pager li) {
      border-radius: 8px;
      background-color: #fff;
      border: 1px solid #eee;
      &:hover {
        color: #0e874d;
        background-color: #e8f5e9;
      }
    }
  }
}

/* --- Grid 布局 --- */
.grid-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 24px;
  width: 100%;
}

/* 骨架屏卡片 */
.skeleton-card {
  border-radius: 20px;
  background: #fff;
  padding: 12px;
  border: 1px solid #f0f0f0;
}

/* 卡片容器 */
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
    border-color: rgba(14, 135, 77, 0.2);
  }
}

/* 进场动画 */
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

/* --- 响应式 --- */
/* SearchResultView.vue - 底部新增 */

@media (max-width: 768px) {
  .result-page {
    padding: 10px !important;
    padding-bottom: 100px !important; /* 避开 Dock */
  }

  /* 1. 顶部仪表盘适配 */
  .header-dashboard {
    flex-direction: column; /* 上下排列 */
    align-items: flex-start;
    padding: 20px !important;
    gap: 15px;
    border-radius: 16px !important;

    .info-content {
      width: 100%;

      .title {
        font-size: 24px !important; /* 标题改小 */
        word-break: break-all; /* 防止长关键词撑破 */
      }

      .stats {
        font-size: 13px;
        margin-top: 5px;
      }
    }

    /* 分页器居中 */
    .pagination-box {
      width: 100%;
      display: flex;
      justify-content: center;
      margin-top: 10px;

      /* 强制缩小分页按钮，防止换行 */
      :deep(.el-pagination) {
        --el-pagination-button-width: 28px;
        --el-pagination-button-height: 28px;
        font-size: 12px;
      }
    }
  }

  /* 2. 核心：强制改为双列布局 (一行两个) */
  .grid-container {
    display: grid;
    /* 强制两列，不使用 auto-fill */
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 10px !important; /* 间距缩小 */
  }

  /* 骨架屏也要同步 */
  .skeleton-card {
    height: 220px; /* 限制高度 */
    overflow: hidden;
  }
}
</style>
