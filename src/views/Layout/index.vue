<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Delete } from '@element-plus/icons-vue'
import DockNav from './components/DockNav.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
//引入 AiView 组件
import AiView from './components/AiView.vue'

// --- 新增：引入 Pinia 用于切换模式 ---
import { useRiskSettingsStore } from '@/stores/riskSettings'
import { storeToRefs } from 'pinia'

import { useFavoritesStore } from '@/stores/favorites'
const favStore = useFavoritesStore()
onMounted(() => {
  if (localStorage.getItem('userToken')) {
    favStore.initFavorites()
  }
})

const router = useRouter()
const riskStore = useRiskSettingsStore()
const { isStrictMode } = storeToRefs(riskStore)

// 切换模式函数
const toggleRiskMode = () => {
  riskStore.toggleMode()
  // 🔥 新增：点击后的文字提示，解决用户不知道这是干嘛的问题
  ElMessage.success({
    message: isStrictMode.value
      ? '算法已切换至：严谨模式 (精准计算)'
      : '算法已切换至：估算模式 (快速评估)',
    duration: 1500,
    offset: 70, // 稍微往下一点，避开顶部栏
    grouping: true, // 防止疯狂点击出现堆叠
  })
}

// --- 1. 登录状态逻辑 ---
const isLogin = computed(() => {
  return !!localStorage.getItem('userToken')
})

// --- 2. 搜索相关状态 ---
const searchValue = ref('')
const historySearchList = ref([])
const showHistoryBox = ref(false)
const activeTagIndex = ref(-1)

// --- 3. 初始化加载 ---
onMounted(() => {
  loadHistory()
})

const loadHistory = () => {
  const local = localStorage.getItem('user_history_search')
  historySearchList.value = local ? JSON.parse(local) : []
}

// --- 4. 核心搜索功能 ---
const startsearch = () => {
  const keyword = searchValue.value.trim()
  showHistoryBox.value = false
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur()
  }
  if (!keyword) return
  saveHistory(keyword)
  router.push({
    path: `/searchresult`,
    query: { keyword: keyword },
  })
}

const saveHistory = (keyword) => {
  const distinctList = historySearchList.value.filter((item) => item !== keyword)
  distinctList.unshift(keyword)
  if (distinctList.length > 10) distinctList.pop()
  historySearchList.value = distinctList
  localStorage.setItem('user_history_search', JSON.stringify(distinctList))

  if (showHistoryBox.value) {
    nextTick(() => {
      activeTagIndex.value = -1
      setTimeout(() => {
        activeTagIndex.value = historySearchList.value.length - 1
      }, 50)
    })
  }
}

const clickHistoryItem = (item) => {
  searchValue.value = item
  showHistoryBox.value = false
  setTimeout(() => {
    startsearch()
  }, 200)
}

const clearHistory = () => {
  activeTagIndex.value = -1
  setTimeout(() => {
    historySearchList.value = []
    localStorage.removeItem('user_history_search')
  }, 300)
}

// --- 5. 焦点控制 ---
const onFocus = () => {
  if (historySearchList.value.length > 0) {
    showHistoryBox.value = true
    nextTick(() => {
      activeTagIndex.value = 0
      const timer = setInterval(() => {
        if (activeTagIndex.value < historySearchList.value.length - 1) {
          activeTagIndex.value++
        } else {
          clearInterval(timer)
        }
      }, 80)
    })
  }
}

const onBlur = () => {
  setTimeout(() => {
    showHistoryBox.value = false
  }, 100)
}

// 退出登录
const handleLogout = () => {
  ElMessageBox.confirm('确定要退出当前账号吗？', '提示', {
    confirmButtonText: '确认退出',
    cancelButtonText: '取消',
    type: 'warning',
    buttonSize: 'default',
  })
    .then(() => {
      // 清除 Token (根据你的登录逻辑调整 key)
      localStorage.removeItem('userToken')
      ElMessage.success('已安全退出')
      router.push('/login')
    })
    .catch(() => {})
}
</script>

<template>
  <div class="topBox">
    <div class="slogan">
      <p>一切为了您的健康</p>
    </div>

    <div class="search-container">
      <div class="search-bar">
        <input
          type="text"
          v-model="searchValue"
          @focus="onFocus"
          @blur="onBlur"
          @keyup.enter="startsearch"
          placeholder="搜索食物"
        />
        <button @click="startsearch">
          <el-icon><Search /></el-icon>
        </button>
      </div>

      <transition name="history-fade">
        <div
          class="history-panel"
          v-if="showHistoryBox && historySearchList.length > 0"
          @mousedown.stop=""
        >
          <div class="panel-header">
            <span class="title">历史搜索</span>
            <span class="clear-btn" @click="clearHistory">
              <el-icon class="clear-icon"><Delete /></el-icon> 清空
            </span>
          </div>
          <div class="tags-wrapper">
            <span
              class="tag"
              v-for="(item, index) in historySearchList"
              :key="item"
              @click="clickHistoryItem(item)"
              :class="{
                'tag-enter': index <= activeTagIndex,
                'tag-leave': activeTagIndex === -1 && showHistoryBox.value,
              }"
            >
              {{ item }}
            </span>
          </div>
        </div>
      </transition>
    </div>

    <div class="right-section">
      <div class="mode-switch-wrapper" @click="toggleRiskMode">
        <span class="mode-label">算法:</span>
        <div class="mode-text" :class="isStrictMode ? 'strict' : 'loose'">
          {{ isStrictMode ? '严谨' : '估算' }}
        </div>
        <div class="toggle-track" :class="{ active: !isStrictMode }">
          <div class="toggle-knob"></div>
        </div>
      </div>

      <div v-if="!isLogin" class="auth-links">
        <router-link to="/login?login" class="auth-btn">登录</router-link>
        <router-link to="/login?register" class="auth-btn">注册</router-link>
      </div>

      <div v-else class="user-profile">
        <span class="welcome-text">欢迎您</span>
        <div class="dropdown-wrapper">
          <div class="avatar-box">
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="48" fill="#0e874d" stroke="#f0f0f0" stroke-width="2" />
              <circle cx="50" cy="40" r="20" fill="#ffffff" />
              <ellipse cx="50" cy="85" rx="18" ry="25" fill="#ffffff" />
              <circle cx="42" cy="38" r="3" fill="#333333" />
              <circle cx="58" cy="38" r="3" fill="#333333" />
              <path
                d="M 42 48 Q 50 55 58 48"
                stroke="#333333"
                stroke-width="2"
                fill="none"
                stroke-linecap="round"
              />
            </svg>
          </div>
          <div class="dropdown-menu">
            <router-link to="/profile" class="menu-item">我的主页</router-link>
            <div class="menu-item logout" @click="handleLogout">退出登录</div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <router-view></router-view>
  <AiView />
  <DockNav></DockNav>
</template>

<style scoped lang="scss">
/* --- 保持原有基础样式 --- */
a {
  text-decoration: none;
  color: inherit;
}
p {
  font-family: 'Xingshu', sans-serif;
}

.topBox {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 60px;
  background-color: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);

  /* 🔥 修复：层级提高，防止被轮播图遮挡，确保吸顶不消失 */
  z-index: 9999;

  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 40px;
  box-sizing: border-box;
  transition: all 0.3s ease;
}
.topBox:focus-within {
  background-color: rgba(255, 255, 255, 0.95);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
}

.slogan {
  width: 200px;
  cursor: default;
  p {
    font-family: 'Xingshu', sans-serif;
    font-size: 24px;
    font-weight: bold;
    color: #0e874d;
    margin: 0;
    white-space: nowrap;
  }
}

.search-container {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: 40%;
  max-width: 480px;
  min-width: 280px;
  transition: all 0.3s ease;
}

.search-bar {
  position: relative;
  width: 100%;
  height: 40px;
  background-color: #f2f4f7;
  border-radius: 20px;
  display: flex;
  align-items: center;
  transition: all 0.4s cubic-bezier(0.22, 1, 0.36, 1);
  border: 1px solid transparent;
  padding-right: 2px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);

  &:has(input:focus) {
    background-color: #fff;
    border-color: #0e874d;
    transform: translateY(-5px);
    box-shadow: 0 8px 20px rgba(14, 135, 77, 0.18);
    width: 102%;
  }

  input {
    flex: 1;
    height: 100%;
    border: none;
    background: transparent;
    outline: none;
    padding: 0 20px;
    font-size: 14px;
    color: #333;
    &::placeholder {
      color: #999;
      transition: color 0.3s ease;
    }
    &:focus::placeholder {
      color: #ccc;
    }
  }

  button {
    height: 36px;
    width: 36px;
    border: none;
    background: linear-gradient(135deg, #ad869a 0%, #c5c987 100%);
    color: white;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
    margin-right: 2px;
    box-shadow: 0 2px 6px rgba(173, 134, 154, 0.2);

    .search-bar:has(input:focus) & {
      transform: scale(1.05);
      box-shadow: 0 3px 10px rgba(173, 134, 154, 0.3);
    }
    .el-icon {
      font-size: 18px;
      transition: transform 0.5s ease;
    }
    &:hover {
      background: linear-gradient(135deg, #9bc646 0%, #05bae3 100%);
      .el-icon {
        transform: rotate(360deg);
      }
    }
    &:active {
      transform: scale(0.95);
    }
  }
}

/* 历史记录面板 */
.history-panel {
  position: absolute;
  top: 55px;
  left: 0;
  width: 100%;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  padding: 15px;
  box-sizing: border-box;
  z-index: 1001;
  visibility: visible;
  transform-origin: top center;
  transition: box-shadow 0.3s ease;

  &:hover {
    box-shadow: 0 12px 32px rgba(14, 135, 77, 0.18);
  }

  .search-bar:has(input:focus) + .history-fade-enter-active &,
  .search-bar:has(input:focus) + .history-fade-leave-active & {
    top: 60px;
  }

  .panel-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 12px;
    font-size: 12px;
    color: #999;
    align-items: center;
    .title {
      font-weight: 500;
      opacity: 0;
      animation: titleFadeIn 0.5s ease forwards;
    }
    .clear-btn {
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px 8px;
      border-radius: 12px;
      transition: all 0.3s;
      opacity: 0;
      animation: titleFadeIn 0.5s ease 0.2s forwards;
      &:hover {
        color: #ff4d4f;
        background-color: rgba(255, 77, 79, 0.1);
        transform: translateX(2px);
      }
      &:hover .clear-icon {
        transform: rotate(15deg);
      }
    }
  }

  .tags-wrapper {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    overflow: hidden;
  }

  .tag {
    padding: 6px 12px;
    background-color: #f7f8fa;
    border-radius: 16px;
    font-size: 13px;
    color: #555;
    cursor: pointer;
    transition: all 0.3s;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    opacity: 0;
    transform: scale(0.85) translateY(10px);
    pointer-events: none;

    &.tag-enter {
      opacity: 1;
      transform: scale(1) translateY(0);
      pointer-events: auto;
    }
    &.tag-leave {
      opacity: 0;
      transform: scale(0.8) translateY(5px);
    }
    &:hover {
      color: #0e874d;
      background-color: rgba(14, 135, 77, 0.15);
      transform: scale(1.05);
    }
  }
}

/* 动画关键帧 */
.history-fade-enter-active {
  animation: panelEnter 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.history-fade-leave-active {
  animation: panelLeave 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

@keyframes panelEnter {
  0% {
    opacity: 0;
    transform: scale(0.92) translateY(-10px);
    visibility: hidden;
  }
  70% {
    transform: scale(1.02) translateY(2px);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
    visibility: visible;
  }
}
@keyframes panelLeave {
  0% {
    opacity: 1;
    transform: scale(1) translateY(0);
    visibility: visible;
  }
  100% {
    opacity: 0;
    transform: scale(0.95) translateY(-8px);
    visibility: hidden;
  }
}
@keyframes titleFadeIn {
  from {
    opacity: 0;
    transform: translateX(-5px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* --- 右侧区域 & 模式切换样式 --- */
.right-section {
  display: flex;
  align-items: center;
  height: 100%;
  gap: 15px;
  transition: all 0.3s ease;
  .topBox:focus-within & {
    transform: translateY(2px);
  }

  .mode-switch-wrapper {
    display: flex;
    align-items: center;
    gap: 6px;
    background: #f7f8fa;
    padding: 4px 10px;
    border-radius: 20px;
    cursor: pointer;
    user-select: none;
    transition: all 0.2s;
    border: 1px solid transparent;

    &:hover {
      background: #f0f2f5;
    }

    .mode-label {
      font-size: 12px;
      color: #999;
    }

    .mode-text {
      font-size: 13px;
      font-weight: bold;
      width: 30px;
      text-align: center;
      &.strict {
        color: #333;
      }
      &.loose {
        color: #0e874d;
      }
    }

    .toggle-track {
      width: 32px;
      height: 18px;
      border-radius: 10px;
      background-color: #333;
      position: relative;
      transition: background-color 0.3s ease;

      .toggle-knob {
        width: 14px;
        height: 14px;
        background: #fff;
        border-radius: 50%;
        position: absolute;
        top: 2px;
        left: 2px;
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      }

      &.active {
        background-color: #0e874d;
        .toggle-knob {
          transform: translateX(14px);
        }
      }
    }
  }

  .auth-links {
    display: flex;
    gap: 15px;
    .auth-btn {
      width: 60px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 20px;
      font-size: 14px;
      font-weight: bold;
      cursor: pointer;
      background: linear-gradient(135deg, #ad869a 0%, #c5c987 100%);
      color: white;
      border: 1px solid transparent;
      transition: all 0.3s ease;
      &:hover {
        opacity: 0.9;
        transform: scale(1.05);
        box-shadow: 0 4px 10px rgba(173, 134, 154, 0.4);
      }
    }
  }

  .user-profile {
    display: flex;
    align-items: center;
    gap: 15px;
    .welcome-text {
      font-size: 14px;
      color: #666;
    }
    .dropdown-wrapper {
      position: relative;
      .avatar-box {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        overflow: hidden;
        cursor: pointer;
        border: 2px solid #fff;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        transition: transform 0.2s;
        svg {
          width: 100%;
          height: 100%;
        }
        &:hover {
          transform: scale(1.05);
        }
      }
      &:hover .dropdown-menu {
        opacity: 1;
        transform: translateY(0);
        pointer-events: auto;
      }
      .dropdown-menu {
        position: absolute;
        top: 100%;
        right: 0;
        margin-top: 10px;
        width: 140px;
        background: #fff;
        border-radius: 8px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
        padding: 8px 0;
        opacity: 0;
        transform: translateY(-10px);
        pointer-events: none;
        transition: all 0.2s ease;
        &::before {
          content: '';
          position: absolute;
          top: -6px;
          right: 14px;
          width: 12px;
          height: 12px;
          background: #fff;
          transform: rotate(45deg);
          box-shadow: -2px -2px 5px rgba(0, 0, 0, 0.03);
        }
        .menu-item {
          display: block;
          padding: 10px 20px;
          font-size: 14px;
          color: #333;
          transition: background 0.2s;
          cursor: pointer;
          &:hover {
            background-color: #f5f7fa;
            color: #0e874d;
          }
          &.logout {
            border-top: 1px solid #f0f0f0;
            color: #ff4d4f;
          }
        }
      }
    }
  }
}

/* ============================
   🔥 移动端适配
   ============================ */
@media (max-width: 768px) {
  .topBox {
    padding: 0 15px;
  }
  .slogan {
    display: none;
  }
  .search-container {
    width: 65%;
    left: 15px;
    transform: none;
  }
  .right-section {
    margin-left: auto;
    gap: 8px;
  }
  .search-bar:has(input:focus) {
    transform: translateY(-3px);
    width: 101%;
  }

  /* 🔥 移动端：仅隐藏 "算法:" 标签，保留 "严谨/估算" 文字 */
  .mode-switch-wrapper .mode-label {
    display: none;
  }
  .mode-switch-wrapper .mode-text {
    display: none;
  }

  .right-section .user-profile {
    display: none;
  }
  .auth-links {
    display: none;
  }
  .right-section .auth-links {
    display: none;
  }
}
</style>
