import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useRiskSettingsStore = defineStore('riskSettings', () => {
  // 1. State: 从 localStorage 读取默认值，如果没有则默认为 true (严格模式)
  const isStrictMode = ref(localStorage.getItem('user_risk_strict_mode') !== 'false')

  // 2. Action: 切换模式
  const toggleMode = () => {
    isStrictMode.value = !isStrictMode.value
  }

  // 3. 监听变化并保存到本地，实现持久化
  watch(isStrictMode, (newVal) => {
    localStorage.setItem('user_risk_strict_mode', newVal)
  })

  return {
    isStrictMode,
    toggleMode,
  }
})
