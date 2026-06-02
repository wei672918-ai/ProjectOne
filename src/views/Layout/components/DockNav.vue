<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const route = useRoute()
const dockRef = ref(null)
const mouseX = ref(null)

// --- 动画状态管理 ---
let rafId = null
let resetTimer = null

// --- 高颜值图标配置 ---
const apps = ref([
  {
    id: 1,
    name: '首页',
    path: '/',
    icon: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="16" fill="url(#grad_green)"/><path d="M32 14L12 28V52H22V36H42V52H52V28L32 14Z" fill="white" fill-opacity="0.9"/><path d="M26 28C26 28 29 24 32 24C35 24 38 28 38 28" stroke="#34C759" stroke-width="3" stroke-linecap="round"/><defs><linearGradient id="grad_green" x1="32" y1="0" x2="32" y2="64" gradientUnits="userSpaceOnUse"><stop stop-color="#4CD964"/><stop offset="1" stop-color="#2E8B57"/></linearGradient></defs></svg>`,
  },
  {
    id: 2,
    name: '搜索',
    path: '/searchresult',
    icon: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="16" fill="url(#grad_blue)"/><circle cx="28" cy="28" r="14" stroke="white" stroke-width="4"/><path d="M38 38L50 50" stroke="white" stroke-width="4" stroke-linecap="round"/><path d="M28 20V24M28 32V36M20 28H24M32 28H36" stroke="white" stroke-width="2" stroke-linecap="round" stroke-opacity="0.5"/><path d="M36 16C36 16 42 12 46 16C50 20 46 26 46 26" fill="#81D4FA"/><defs><linearGradient id="grad_blue" x1="32" y1="0" x2="32" y2="64" gradientUnits="userSpaceOnUse"><stop stop-color="#5AC8FA"/><stop offset="1" stop-color="#007AFF"/></linearGradient></defs></svg>`,
  },
  {
    id: 3,
    name: '收藏夹',
    path: '/favorites',
    icon: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="16" fill="url(#grad_pink)"/><path d="M32 54L27.6 50.1C12 36.2 1.5 26.8 1.5 15.4C1.5 6 8.6 1.5 15.5 1.5C19.4 1.5 23.2 3.3 25.5 6L32 13L38.5 6C40.8 3.3 44.6 1.5 48.5 1.5C55.4 1.5 62.5 6 62.5 15.4C62.5 26.8 52 36.2 36.4 50.1L32 54Z" fill="white" transform="scale(0.5) translate(32, 32)"/><ellipse cx="32" cy="48" rx="18" ry="6" fill="black" fill-opacity="0.1"/><defs><linearGradient id="grad_pink" x1="32" y1="0" x2="32" y2="64" gradientUnits="userSpaceOnUse"><stop stop-color="#FF5E3A"/><stop offset="1" stop-color="#FF2A68"/></linearGradient></defs></svg>`,
  },
  {
    id: 4,
    name: '个人中心',
    path: '/profile',
    icon: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="16" fill="url(#grad_grey)"/><circle cx="32" cy="24" r="10" fill="white"/><path d="M32 38C20 38 12 46 12 52V54H52V52C52 46 44 38 32 38Z" fill="white"/><defs><linearGradient id="grad_grey" x1="32" y1="0" x2="32" y2="64" gradientUnits="userSpaceOnUse"><stop stop-color="#D1D1D6"/><stop offset="1" stop-color="#8E8E93"/></linearGradient></defs></svg>`,
  },
  {
    id: 5,
    name: '登录',
    path: '/login',
    icon: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="16" fill="url(#grad_orange)"/><circle cx="32" cy="24" r="8" stroke="white" stroke-width="4"/><path d="M32 32V46" stroke="white" stroke-width="4" stroke-linecap="round"/><path d="M24 46H40" stroke="white" stroke-width="4" stroke-linecap="round"/><defs><linearGradient id="grad_orange" x1="32" y1="0" x2="32" y2="64" gradientUnits="userSpaceOnUse"><stop stop-color="#FF9500"/><stop offset="1" stop-color="#FF5E3A"/></linearGradient></defs></svg>`,
  },
])

// --- 响应式配置 ---
const isMobile = ref(false)

// 默认电脑端参数
const defaultConfig = {
  baseSize: 60,
  maxScale: 1.5,
  maxLift: 40,
  sigma: 60,
  gap: 25,
}

// 手机端参数（更小、更紧凑）
const mobileConfig = {
  baseSize: 45, // 图标变小
  maxScale: 1.1, // 几乎不放大
  maxLift: 0, // 不升起
  sigma: 0,
  gap: 15, // 间距变小
}

// 当前生效的配置
const config = ref({ ...defaultConfig })

onMounted(() => {
  const checkMobile = () => {
    isMobile.value = window.innerWidth <= 768
    if (isMobile.value) {
      config.value = { ...mobileConfig }
    } else {
      config.value = { ...defaultConfig }
    }
  }

  checkMobile()
  window.addEventListener('resize', checkMobile)

  onUnmounted(() => {
    window.removeEventListener('resize', checkMobile)
  })
})

// --- 动画逻辑 ---

const handleMouseMove = (e) => {
  // 🔥 核心修改：手机端直接禁用物理引擎，防止乱跳
  if (isMobile.value) return

  if (!dockRef.value) return
  if (resetTimer) {
    clearTimeout(resetTimer)
    resetTimer = null
  }
  if (rafId) return

  const clientX = e.clientX
  rafId = requestAnimationFrame(() => {
    if (dockRef.value) {
      mouseX.value = clientX - dockRef.value.getBoundingClientRect().left
    }
    rafId = null
  })
}

const resetIcons = () => {
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  resetTimer = setTimeout(() => {
    mouseX.value = null
  }, 50)
}

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId)
  if (resetTimer) clearTimeout(resetTimer)
})

const handleIconClick = (app) => {
  if (app.path === '/login') {
    if (localStorage.getItem('userToken')) {
      ElMessageBox.confirm('您当前已经登陆,前往登录页面,将退出当前账号', '提示', {
        confirmButtonText: 'go',
        cancelButtonText: '取消',
        type: 'warning',
        buttonSize: 'default',
      }).then(() => {
        localStorage.removeItem('userToken')
        ElMessage.success('已安全退出')
        router.push('/login')
      })
      return
    } else {
      ElMessageBox.confirm('确定前往登录页面吗?', '提示', {
        confirmButtonText: 'go',
        cancelButtonText: '取消',
        type: 'warning',
        buttonSize: 'default',
      }).then(() => {
        router.push('/login')
      })
      return
    }
  }
  if (app.path) router.push(app.path)
}

const calculateInfluence = (index) => {
  if (mouseX.value === null || isMobile.value) return 0
  const paddingLeft = 30
  const iconPosition =
    paddingLeft + index * (config.value.baseSize + config.value.gap) + config.value.baseSize / 2
  const distance = Math.abs(mouseX.value - iconPosition)
  if (distance > config.value.sigma * 2.5) return 0
  const influence = Math.exp(-(distance * distance) / (2 * config.value.sigma * config.value.sigma))
  return influence
}

const getWrapperStyle = (index) => {
  const influence = calculateInfluence(index)
  const width =
    config.value.baseSize + config.value.baseSize * (config.value.maxScale - 1) * influence
  return {
    width: `${width}px`,
    height: `${config.value.baseSize}px`,
    transition: 'width 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  }
}

const getInnerStyle = (index) => {
  const influence = calculateInfluence(index)
  const scale = 1 + (config.value.maxScale - 1) * influence
  const lift = (scale - 1) * (config.value.baseSize * 0.5)
  return {
    width: `${config.value.baseSize}px`,
    height: `${config.value.baseSize}px`,
    transform: `scale(${scale}) translateY(-${lift}px)`,
    transformOrigin: 'bottom center',
    transition: 'transform 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    zIndex: Math.round(scale * 100),
  }
}
</script>

<template>
  <div class="dock-wrapper">
    <div
      class="dock-container"
      ref="dockRef"
      @mousemove="handleMouseMove"
      @mouseleave="resetIcons"
      :style="{ gap: `${config.gap}px` }"
    >
      <div
        v-for="(app, index) in apps"
        :key="app.id"
        class="dock-item-wrapper"
        :style="getWrapperStyle(index)"
        @click="handleIconClick(app)"
      >
        <div class="dock-item-inner" :style="getInnerStyle(index)">
          <div class="app-icon" v-html="app.icon"></div>
          <div v-if="route.path === app.path" class="active-dot"></div>
        </div>
        <div v-if="!isMobile" class="tooltip">{{ app.name }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.dock-wrapper {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 2vh;

  display: flex;
  justify-content: center;
  /* 🔥 核心修复：防止 height: 0 的父容器把子元素压扁 */
  align-items: flex-end;

  z-index: 9999;
  pointer-events: none;
  height: 0;
  overflow: visible;
}

.dock-container {
  pointer-events: auto;
  display: flex;
  align-items: flex-end;

  background: rgba(255, 255, 255, 0.65);
  backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.8);
  border-radius: 32px;

  padding: 12px 30px;

  box-shadow:
    0 10px 25px rgba(0, 0, 0, 0.1),
    0 2px 10px rgba(0, 0, 0, 0.05);

  /* 🔥 确保有高度，不再被压缩 */
  height: auto;
  min-height: 80px;

  box-sizing: border-box;
  transition: all 0.2s ease-out;
}

.dock-item-wrapper {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:hover .tooltip {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.dock-item-inner {
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  will-change: transform;
}

.app-icon {
  width: 100%;
  height: 100%;
  border-radius: 12px;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.15));
  transition: filter 0.3s;

  :deep(svg) {
    width: 100%;
    height: 100%;
    display: block;
  }
}

.dock-item-wrapper:hover .app-icon {
  filter: drop-shadow(0 8px 15px rgba(0, 0, 0, 0.25));
}

.active-dot {
  position: absolute;
  bottom: -10px;
  width: 4px;
  height: 4px;
  background: #333;
  border-radius: 50%;
  opacity: 0.8;
}

.tooltip {
  position: absolute;
  top: -50px;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(10px);
  color: #fff;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  pointer-events: none;
  opacity: 0;
  transform: translateY(10px) scale(0.9);
  transition: all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  white-space: nowrap;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  z-index: 9999;

  &::after {
    content: '';
    position: absolute;
    bottom: -5px;
    left: 50%;
    transform: translateX(-50%);
    border-left: 5px solid transparent;
    border-right: 5px solid transparent;
    border-top: 5px solid rgba(0, 0, 0, 0.8);
  }
}

/* ============================
   🔥 移动端适配
   ============================ */
@media (max-width: 768px) {
  .dock-wrapper {
    bottom: 0.5vh;
    padding: 0 10px;
    box-sizing: border-box;
  }

  .dock-container {
    padding: 10px 20px;
    border-radius: 24px;
    max-width: 100%;

    /* 移动端图标变小了，高度相应减小 */
    min-height: 65px;

    overflow-x: auto;
    scrollbar-width: none;
    box-shadow: 0 5px 20px rgba(0, 0, 0, 0.15);
  }

  .active-dot {
    bottom: -8px;
  }
}
</style>
