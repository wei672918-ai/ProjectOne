import axios from 'axios'
import { ElMessage } from 'element-plus'
import { router } from '@/router'

const request = axios.create({
  // 🟢 修改点：使用相对路径 /api，上线后 Nginx 会自动转发给 3000 端口
  baseURL: '/api',
  timeout: 5000,
})

// --- 请求拦截器：自动带上 Token ---
request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('userToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// --- 响应拦截器：统一处理错误 ---
request.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    // 如果是 401/403 (未授权)，说明 Token 过期或无效，强制跳回登录页
    if (error.response && error.response.status === 403) {
      ElMessage.error('登录已过期，请重新登录')
      localStorage.removeItem('userToken')
      localStorage.removeItem('userInfo')
      router.push('/login')
    } else {
      ElMessage.error(error.response?.data?.message || '网络请求失败')
    }
    return Promise.reject(error)
  },
)

export default request
