import axios from 'axios'
import { LocalStorageUtil } from "@/utils";

const axiosInstance = axios.create({
//   baseURL: import.meta.env.VITE_API_URL,
  baseURL: '/api/v1',
  timeout: parseInt(import.meta.env.VITE_API_TIMEOUT),
  headers: {
    'Content-Type': 'application/json',
    // 其他默认 headers
  }
})

// 请求拦截器
axiosInstance.interceptors.request.use(
  (config) => {
    console.log("请求拦截器", config)
    // 在发送请求前做些什么，例如添加 token
    const token = LocalStorageUtil.get('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    // 对请求错误做些什么
    return Promise.reject(error)
  }
)

// 响应拦截器
axiosInstance.interceptors.response.use(
  (response) => {
    // 对响应数据做点什么
    return response.data
  },
  (error) => {
    // 对响应错误做点什么
    // if (error.response?.status === 401) {
    //   // 处理未授权错误
    //   window.location.href = '/login'
    // }
    return Promise.reject(error)
  }
)

export default axiosInstance