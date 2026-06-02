<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useFavoritesStore } from '@/stores/favorites'
import { useRiskSettingsStore } from '@/stores/riskSettings'
import { getUserProfile } from '@/apis/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Star,
  Trophy,
  Odometer,
  ArrowRight,
  SwitchButton,
  Operation,
} from '@element-plus/icons-vue'

const router = useRouter()
const favStore = useFavoritesStore()
const riskStore = useRiskSettingsStore()
const { isStrictMode } = storeToRefs(riskStore)

const isLoading = ref(true)

// --- 用户信息 ---
const userInfo = ref({
  username: '加载中...',
  email: '',
  bio: '保持健康，保持活力 🌱', // 默认签名
  avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
  days: 1,
  score: 60,
})

// 计算属性：直接从 Store 获取收藏数，保证实时性
const favCount = computed(() => favStore.favorites.length)

// --- 初始化加载 ---
onMounted(async () => {
  try {
    // 1. 获取用户信息 (包含天数、分数等)
    const res = await getUserProfile()
    // 合并后端数据，保留默认值
    userInfo.value = { ...userInfo.value, ...res.data }
  } finally {
    isLoading.value = false
  }

  // 2. 确保收藏列表是最新的
  if (!favStore.isLoaded) {
    favStore.initFavorites()
  }
})

// --- 交互逻辑 ---

// 切换算法模式
const toggleRiskMode = () => {
  riskStore.toggleMode()
  ElMessage.success(`已切换为${isStrictMode.value ? '权威严谨' : '智能估算'}模式`)
}

// 退出登录
const handleLogout = () => {
  ElMessageBox.confirm('确定要退出当前账号吗？', '提示', {
    confirmButtonText: '确认退出',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      localStorage.removeItem('userToken')
      localStorage.removeItem('userInfo')
      // 可以在这里清空 pinia 状态，或者直接重载页面
      ElMessage.success('已安全退出')
      router.push('/login')
    })
    .catch(() => {})
}

// 跳转收藏页
const goFavorites = () => {
  router.push('/favorites')
}
</script>

<template>
  <div class="profile-page">
    <div class="content-wrapper fade-in-up">
      <!-- 1. 头部用户信息卡片 -->
      <div class="profile-header card-glass" v-loading="isLoading">
        <div class="user-info-center">
          <div class="avatar-box">
            <el-avatar :size="80" :src="userInfo.avatar" class="avatar" />
          </div>
          <div class="text-info">
            <h2 class="username">{{ userInfo.username }}</h2>
            <p class="bio">{{ userInfo.bio }}</p>
          </div>
        </div>
      </div>

      <!-- 2. 数据概览 -->
      <div class="stats-grid">
        <div class="stat-card" @click="goFavorites">
          <div class="icon-box red">
            <el-icon><Star /></el-icon>
          </div>
          <div class="stat-data">
            <span class="num">{{ favCount }}</span>
            <span class="label">收藏食物</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="icon-box blue">
            <el-icon><Trophy /></el-icon>
          </div>
          <div class="stat-data">
            <span class="num">{{ userInfo.days }}</span>
            <span class="label">坚持天数</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="icon-box green">
            <el-icon><Odometer /></el-icon>
          </div>
          <div class="stat-data">
            <span class="num">{{ userInfo.score }}</span>
            <span class="label">健康评分</span>
          </div>
        </div>
      </div>

      <!-- 3. 功能菜单列表 -->
      <div class="menu-section card-glass">
        <div class="menu-group">
          <h3 class="group-title">偏好设置</h3>

          <!-- 算法模式切换 -->
          <div class="menu-item" @click="toggleRiskMode">
            <div class="item-left">
              <div class="icon-bg purple">
                <el-icon><Operation /></el-icon>
              </div>
              <span class="item-name">风险计算模式</span>
            </div>
            <div class="item-right">
              <span class="status-tag" :class="isStrictMode ? 'strict' : 'loose'">
                {{ isStrictMode ? '权威严谨' : '智能估算' }}
              </span>
              <el-icon class="arrow"><ArrowRight /></el-icon>
            </div>
          </div>
        </div>

        <div class="divider"></div>

        <div class="menu-group">
          <h3 class="group-title">账号管理</h3>
          <!-- 已移除通用设置 -->

          <div class="menu-item logout" @click="handleLogout">
            <div class="item-left">
              <div class="icon-bg red-light">
                <el-icon><SwitchButton /></el-icon>
              </div>
              <span class="item-name">退出登录</span>
            </div>
            <el-icon class="arrow"><ArrowRight /></el-icon>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
/* 全局容器 */
.profile-page {
  min-height: 100vh;
  width: 100%;
  background-color: #f5f7fa;
  padding: 40px 20px 120px; /* 底部留出 Dock 空间 */
  box-sizing: border-box;
  display: flex;
  justify-content: center;
}

.content-wrapper {
  width: 100%;
  max-width: 600px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 通用毛玻璃卡片 */
.card-glass {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.04);
  padding: 24px;
}

/* 1. 头部用户信息 (居中布局) */
.profile-header {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 30px 20px;

  .user-info-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 15px;

    .avatar-box {
      .avatar {
        border: 4px solid #fff;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
      }
    }

    .text-info {
      .username {
        margin: 0;
        font-size: 24px;
        color: #333;
        font-weight: 700;
        font-family: 'Xingshu', sans-serif;
      }
      .bio {
        margin: 8px 0 0;
        font-size: 14px;
        color: #888;
        font-family: -apple-system, BlinkMacSystemFont, sans-serif;
      }
    }
  }
}

/* 2. 数据统计网格 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;

  .stat-card {
    background: #fff;
    border-radius: 20px;
    padding: 20px 10px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
    border: 1px solid rgba(0, 0, 0, 0.02);

    &:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
    }

    .icon-box {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;

      &.red {
        background: rgba(255, 77, 79, 0.1);
        color: #ff4d4f;
      }
      &.blue {
        background: rgba(64, 169, 255, 0.1);
        color: #409eff;
      }
      &.green {
        background: rgba(14, 135, 77, 0.1);
        color: #0e874d;
      }
    }

    .stat-data {
      text-align: center;
      .num {
        display: block;
        font-size: 18px;
        font-weight: 700;
        color: #333;
        font-family: 'Helvetica Neue', sans-serif;
      }
      .label {
        font-size: 12px;
        color: #999;
        margin-top: 4px;
      }
    }
  }
}

/* 3. 菜单列表 */
.menu-section {
  padding: 10px 20px;

  .group-title {
    font-size: 12px;
    color: #999;
    margin: 15px 0 10px;
    padding-left: 5px;
  }

  .menu-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 10px;
    border-radius: 12px;
    cursor: pointer;
    transition: background 0.2s;

    &:hover {
      background: rgba(0, 0, 0, 0.03);
    }

    &.logout {
      margin-top: 5px;
      &:hover {
        background: rgba(255, 77, 79, 0.05);
        .item-name {
          color: #ff4d4f;
        }
      }
    }

    .item-left {
      display: flex;
      align-items: center;
      gap: 12px;

      .icon-bg {
        width: 32px;
        height: 32px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;

        &.purple {
          background: #f3e8ff;
          color: #9333ea;
        }
        &.gray {
          background: #f3f4f6;
          color: #4b5563;
        }
        &.red-light {
          background: #fee2e2;
          color: #ef4444;
        }
      }

      .item-name {
        font-size: 15px;
        color: #333;
        font-weight: 500;
      }
    }

    .item-right {
      display: flex;
      align-items: center;
      gap: 8px;

      .status-tag {
        font-size: 12px;
        padding: 4px 10px;
        border-radius: 12px;
        font-weight: 600;

        &.strict {
          background: #e6f7ff;
          color: #096dd9;
        }
        &.loose {
          background: #f6ffed;
          color: #389e0d;
        }
      }

      .arrow {
        color: #ccc;
        font-size: 14px;
      }
    }
  }

  .divider {
    height: 1px;
    background: #f0f0f0;
    margin: 5px 10px;
  }
}

/* 进场动画 */
.fade-in-up {
  animation: fadeInUp 0.5s ease-out;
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
</style>
