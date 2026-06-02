import axios from 'axios'

// 1. 创建 axios 实例
const request = axios.create({
  // 注意：确认你的 Nginx 已经配置好 /other-api 转发到 https://www.mxnzp.com/api
  baseURL: '/other-api/food_heat',
  timeout: 5000,
})

// 2. 请求拦截器 (Request Interceptor)
request.interceptors.request.use(
  (config) => {
    // 🔴 关键修改：将 app_id 和 app_secret 放入 params (URL参数) 中
    // 之前放在 headers 里，API 不识别
    config.params = {
      ...config.params, // 保留原有的查询参数 (比如 keyword)
      app_id: 'mlbpade1rrpipqv2',
      app_secret: 'vigEgLsBBDRrq48tSfVOUrZJygjCu9Ol',
    }

    // (可选) 如果有些 POST 接口强制要求放在 body 里，可以加个判断
    // 但通常这个 API 的 GET 请求都读 params

    return config
  },
  (error) => {
    console.error('请求拦截器错误:', error)
    return Promise.reject(error)
  },
)

// 4. 导出 axios 实例
export { request }
