import axios from 'axios'

// 🔥 核心修改：动态获取后端地址
// 如果是本地开发，使用 '/api' (配合 vite.config.js 代理)
// 如果是生产环境，使用环境变量 VITE_API_URL，或者直接填你的服务器地址
const BASE_URL = import.meta.env.VITE_API_URL || '/api'

// 创建一个专门用于 Auth 的 axios 实例
const authService = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// --- 接口定义 ---

/**
 * 用户注册
 * @param {Object} data { username, password }
 */
export const registerUser = (data) => {
  return authService.post('/register', {
    username: data.username,
    password: data.password,
  })
}

/**
 * 用户登录
 * @param {Object} data { username, password }
 */
export const loginUser = (data) => {
  return authService.post('/login', {
    username: data.username,
    password: data.password,
  })
}

// 模拟发送验证码接口
export const sendVerifyCode = () => {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ data: { message: '验证码已发送' } }), 1000)
  })
}
