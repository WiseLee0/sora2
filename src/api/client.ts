import axios from 'axios'

// 创建 Axios 实例
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_SORA_API_BASE_URL || 'https://api.gpt.ge',
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器 - 添加 Authorization
apiClient.interceptors.request.use((config) => {
  const apiKey = import.meta.env.VITE_SORA_API_KEY
  if (apiKey) {
    config.headers.Authorization = `Bearer ${apiKey}`
  }
  return config
})

// 响应拦截器 - 处理错误
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const message = error.response.data?.error?.message || error.response.data?.message || '请求失败'
      return Promise.reject(new Error(message))
    }
    return Promise.reject(error)
  }
)

export default apiClient
