import axios from 'axios'
import type { AxiosError } from 'axios'
import { LocalStorageUtil } from "@/utils";
import { AuthService } from "@/services";

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    _retried?: boolean
  }
}

function clearTokens() {
  LocalStorageUtil.remove('token')
  LocalStorageUtil.remove('refreshToken')
}
function redirectToLogin() {
  window.location.href = '/login'
}

let refreshPromise: Promise<string | undefined> | null = null

const refreshAccessToken = async () => {
  if (!refreshPromise) {
      refreshPromise = AuthService.refreshToken().then((response) => {
        const { code, data } = response
        if (code === 200) {
          LocalStorageUtil.set('token', data.access_token)
          return data.access_token
        }
      }).catch((error) => {
        clearTokens()
        redirectToLogin()
        throw error
      }).finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise

}

const axiosInstance = axios.create({
  //   baseURL: import.meta.env.VITE_API_URL,
  baseURL: '/api/v1',
  timeout: parseInt(import.meta.env.VITE_API_TIMEOUT),
  headers: {
    'Content-Type': 'application/json',
  }
})

// 请求拦截器
axiosInstance.interceptors.request.use(
  (config) => {
    console.log("请求拦截器", config)
    const token = LocalStorageUtil.get('token')
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    // 对请求错误做些什么
    return Promise.reject(error)
  }
)

interface ResponseError {
  detail: string,
  status: number,
  title: string,
  type: string
}

// 响应拦截器
axiosInstance.interceptors.response.use(
  (response) => {
    return response.data
  },
  async (error: AxiosError<ResponseError>) => {
    const { response, config } = error
    if (!response || !config) return Promise.reject(error)

    const { type } = response.data
    console.log("响应拦截器", error)
    // 处理 access_token_expired 用户令牌过期错误
    if (type === 'access_token_expired' && !config._retried) {
      config._retried = true;      // 防止死循环
      const newToken = await refreshAccessToken();

      config.headers.Authorization = `Bearer ${newToken}`;
      return axiosInstance(config);
    }
    // 处理刷新令牌过期错误
    if (['refresh_token_expired', 'access_token_invalid'].includes(type)) {
      clearTokens()
      redirectToLogin()
    }
    return Promise.reject(error)
  }
)

export default axiosInstance;