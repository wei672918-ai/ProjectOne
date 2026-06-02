<script setup>
import { ref, reactive, nextTick, onMounted, onUnmounted, watch } from 'vue'
import { Close, Position } from '@element-plus/icons-vue'
import MarkdownIt from 'markdown-it'

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
})

const aiWrapperRef = ref(null)

// --- 拖拽逻辑 (保持原样) ---
const pos = reactive({ left: 0, top: 0 })
let startX = 0,
  startY = 0,
  initialLeft = 0,
  initialTop = 0,
  isDragging = false,
  hasMoved = false

onMounted(() => {
  pos.left = window.innerWidth - 76
  pos.top = window.innerHeight - 156
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('mousemove', handleMove)
  window.removeEventListener('mouseup', handleEnd)
  window.removeEventListener('touchmove', handleMove)
  window.removeEventListener('touchend', handleEnd)
  window.removeEventListener('click', handleGlobalClick)
})

const handleResize = () => {
  pos.left = window.innerWidth - 76
  pos.top = window.innerHeight - 156
}

const handleStart = (e) => {
  isDragging = true
  hasMoved = false
  const clientX = e.touches ? e.touches[0].clientX : e.clientX
  const clientY = e.touches ? e.touches[0].clientY : e.clientY
  startX = clientX
  startY = clientY
  initialLeft = pos.left
  initialTop = pos.top
  if (e.type === 'touchstart') {
    window.addEventListener('touchmove', handleMove, { passive: false })
    window.addEventListener('touchend', handleEnd)
  } else {
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleEnd)
  }
}

const handleMove = (e) => {
  if (!isDragging) return
  e.preventDefault()
  const clientX = e.touches ? e.touches[0].clientX : e.clientX
  const clientY = e.touches ? e.touches[0].clientY : e.clientY
  const dx = clientX - startX
  const dy = clientY - startY
  if (Math.abs(dx) > 2 || Math.abs(dy) > 2) hasMoved = true
  let newLeft = initialLeft + dx
  let newTop = initialTop + dy
  const maxLeft = window.innerWidth - 56
  const maxTop = window.innerHeight - 56
  pos.left = Math.max(0, Math.min(newLeft, maxLeft))
  pos.top = Math.max(0, Math.min(newTop, maxTop))
}

const handleEnd = () => {
  isDragging = false
  window.removeEventListener('mousemove', handleMove)
  window.removeEventListener('mouseup', handleEnd)
  window.removeEventListener('touchmove', handleMove)
  window.removeEventListener('touchend', handleEnd)
}

const handleClick = (e) => {
  if (hasMoved) {
    e.stopPropagation()
    return
  }
  toggleChat()
}

// --- 窗口逻辑 ---
const isOpen = ref(false)
const chatWindowStyle = reactive({
  top: 'auto',
  bottom: 'auto',
  left: 'auto',
  right: 'auto',
  transformOrigin: 'bottom right',
})
const transitionName = ref('pop-up')

const calculatePosition = () => {
  const { innerWidth, innerHeight } = window
  const btnCenterX = pos.left + 28
  const btnCenterY = pos.top + 28
  if (btnCenterY < innerHeight / 2) {
    chatWindowStyle.top = '65px'
    chatWindowStyle.bottom = 'auto'
    chatWindowStyle.transformOrigin = chatWindowStyle.transformOrigin.replace('bottom', 'top')
  } else {
    chatWindowStyle.bottom = '70px'
    chatWindowStyle.top = 'auto'
    chatWindowStyle.transformOrigin = chatWindowStyle.transformOrigin.replace('top', 'bottom')
  }
  if (btnCenterX < innerWidth / 2) {
    chatWindowStyle.left = '0px'
    chatWindowStyle.right = 'auto'
    chatWindowStyle.transformOrigin = chatWindowStyle.transformOrigin.replace('right', 'left')
  } else {
    chatWindowStyle.right = '0px'
    chatWindowStyle.left = 'auto'
    chatWindowStyle.transformOrigin = chatWindowStyle.transformOrigin.replace('left', 'right')
  }
}

const loading = ref(false)
const inputText = ref('')
const msgContainer = ref(null)
const messages = ref([
  { role: 'ai', content: '你好！我是你的专属健康助手。\n试试问我：“糖尿病能吃米饭吗？”' },
])

const toggleChat = () => {
  if (hasMoved) return
  if (!isOpen.value) calculatePosition()
  isOpen.value = !isOpen.value
  if (isOpen.value) scrollToBottom()
}

const closeChat = () => {
  isOpen.value = false
}

const handleGlobalClick = (event) => {
  if (!isOpen.value || !aiWrapperRef.value) return
  if (!aiWrapperRef.value.contains(event.target)) closeChat()
}

watch(isOpen, (val) => {
  if (val) setTimeout(() => window.addEventListener('click', handleGlobalClick), 100)
  else window.removeEventListener('click', handleGlobalClick)
})

const renderMarkdown = (text) => {
  return md.render(text)
}

const scrollToBottom = () => {
  nextTick(() => {
    if (msgContainer.value) msgContainer.value.scrollTop = msgContainer.value.scrollHeight
  })
}

const sendMessage = async () => {
  const text = inputText.value.trim()
  if (!text) return
  messages.value.push({ role: 'user', content: text })
  inputText.value = ''
  loading.value = true
  scrollToBottom()

  const token = localStorage.getItem('userToken')
  if (!token) {
    messages.value.push({ role: 'ai', content: '请先登录后再向我提问哦～' })
    loading.value = false
    scrollToBottom()
    return
  }

  try {
    // 🔥 核心修改：使用动态 API 地址
    // 自动判断：如果有配置 VITE_API_URL 就用它，否则回退到 /api (通过代理)
    // 绝对不要写死 http://localhost:3000
    const baseUrl = import.meta.env.VITE_API_URL || '/api'

    // 如果 baseUrl 是 /api，说明是同域或代理；如果是 http 开头，要注意去掉多余的斜杠
    // 简单的处理方式：
    const finalUrl = baseUrl.endsWith('/') ? `${baseUrl}ask` : `${baseUrl}/ask`

    const res = await fetch(finalUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ question: text }),
    })
    const data = await res.json()
    if (data.success) {
      messages.value.push({ role: 'ai', content: data.answer })
    } else {
      messages.value.push({ role: 'ai', content: '抱歉，我现在有点累，请稍后再试。' })
    }
  } catch (err) {
    console.error('AI Request Error:', err)
    messages.value.push({ role: 'ai', content: '网络连接失败，请检查服务器。' })
  } finally {
    loading.value = false
    scrollToBottom()
  }
}
</script>

<template>
  <div
    ref="aiWrapperRef"
    class="ai-wrapper"
    :style="{ left: pos.left + 'px', top: pos.top + 'px' }"
    @mousedown="handleStart"
    @touchstart="handleStart"
    @click="handleClick"
  >
    <transition :name="transitionName">
      <div
        v-if="isOpen"
        class="chat-window"
        :style="chatWindowStyle"
        @mousedown.stop
        @touchstart.stop
        @click.stop
      >
        <div
          class="chat-header"
          @mousedown="handleStart"
          @touchstart="handleStart"
          style="cursor: move"
        >
          <div class="header-left">
            <span class="avatar">🤖</span>
            <span class="title">健康小助手</span>
          </div>
          <span class="close-btn" @mousedown.stop @touchstart.stop @click="closeChat">
            <el-icon><Close /></el-icon>
          </span>
        </div>

        <div class="chat-body" ref="msgContainer">
          <div v-for="(msg, index) in messages" :key="index" :class="['message', msg.role]">
            <div class="bubble">
              <div v-if="msg.role === 'ai'" class="ai-icon">🤖</div>
              <div class="text markdown-body" v-html="renderMarkdown(msg.content)"></div>
            </div>
          </div>
          <div v-if="loading" class="message ai">
            <div class="bubble">
              <div class="ai-icon">🤖</div>
              <div class="text typing">正在思考...</div>
            </div>
          </div>
        </div>

        <div class="chat-footer">
          <input
            v-model="inputText"
            @keyup.enter="sendMessage"
            type="text"
            placeholder="问问我：糖尿病能喝可乐吗？"
            :disabled="loading"
          />
          <button @click="sendMessage" :disabled="loading || !inputText.trim()">
            <el-icon><Position /></el-icon>
          </button>
        </div>
      </div>
    </transition>

    <div class="float-ball" :class="{ hide: isOpen }">
      <div class="pulse-ring"></div>
      <span class="icon">🤖</span>
      <span class="label">问AI</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.ai-wrapper {
  position: fixed;
  z-index: 9999;
  user-select: none;
  touch-action: none;
}
.float-ball {
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, #0e874d, #42b983);
  border-radius: 50%;
  box-shadow: 0 4px 15px rgba(14, 135, 77, 0.4);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: grab;
  transition:
    transform 0.2s,
    opacity 0.3s;
  position: relative;
  color: #fff;
  &:active {
    cursor: grabbing;
    transform: scale(0.95);
  }
  &.hide {
    transform: scale(0);
    opacity: 0;
    pointer-events: none;
  }
  .icon {
    font-size: 24px;
    margin-bottom: -2px;
  }
  .label {
    font-size: 10px;
    font-weight: bold;
  }
  .pulse-ring {
    position: absolute;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    border: 2px solid #42b983;
    animation: pulse 2s infinite;
    opacity: 0;
  }
}
@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 0.8;
  }
  100% {
    transform: scale(1.5);
    opacity: 0;
  }
}

.chat-window {
  position: absolute;
  width: 350px;
  height: 500px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.05);
  cursor: default;
}
.chat-header {
  height: 50px;
  background: linear-gradient(to right, #0e874d, #42b983);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 15px;
  color: #fff;
  user-select: none;
  .header-left {
    display: flex;
    align-items: center;
    gap: 8px;
    .avatar {
      font-size: 20px;
    }
    .title {
      font-weight: bold;
      font-size: 15px;
    }
  }
  .close-btn {
    cursor: pointer;
    padding: 5px;
    transition: transform 0.2s;
    &:hover {
      transform: scale(1.2);
    }
  }
}
.chat-body {
  flex: 1;
  background: #f7f9fc;
  padding: 15px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 15px;
  .message {
    display: flex;
    width: 100%;
    .bubble {
      max-width: 85%;
      display: flex;
      gap: 8px;
    }
    &.ai {
      justify-content: flex-start;
      .ai-icon {
        font-size: 24px;
        margin-top: -2px;
      }
      .text {
        background: #fff;
        border-radius: 12px;
        border-top-left-radius: 2px;
        padding: 12px;
        font-size: 14px;
        line-height: 1.6;
        color: #333;
        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
      }
    }
    &.user {
      justify-content: flex-end;
      .text {
        background: #0e874d;
        color: #fff;
        border-radius: 12px;
        border-top-right-radius: 2px;
        padding: 10px 14px;
        font-size: 14px;
      }
    }
  }
}

:deep(.markdown-body) {
  p {
    margin: 0 0 8px 0;
    &:last-child {
      margin: 0;
    }
  }
  ul,
  ol {
    padding-left: 20px;
    margin: 5px 0;
  }
  strong {
    color: #0e874d;
    font-weight: 800;
  }
}

.chat-footer {
  padding: 10px;
  background: #fff;
  border-top: 1px solid #eee;
  display: flex;
  gap: 8px;
  align-items: center;
  input {
    flex: 1;
    border: 1px solid #eee;
    background: #f5f5f5;
    padding: 10px 15px;
    border-radius: 20px;
    outline: none;
    font-size: 14px;
    transition: all 0.3s;
    &:focus {
      background: #fff;
      border-color: #0e874d;
    }
  }
  button {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #0e874d;
    border: none;
    color: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    &:disabled {
      background: #ccc;
    }
  }
}
.pop-up-enter-active,
.pop-up-leave-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.pop-up-enter-from,
.pop-up-leave-to {
  opacity: 0;
  transform: scale(0.8);
}

@media (max-width: 768px) {
  .chat-window {
    width: 90vw;
    height: 60vh;
  }
}
</style>
