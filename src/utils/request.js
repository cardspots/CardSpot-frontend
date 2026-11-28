// src/utils/request.js
import router from '@/router' // 引入你的路由实例

export async function request(url, options = {}) {
	// 1. 合并默认配置：确保跨域带上 Cookie
	const defaultOptions = {
		credentials: 'include',
		headers: {
			'Content-Type': 'application/json',
			...options.headers,
		},
		...options,
	}

	try {
		const res = await fetch(
			`${import.meta.env.VITE_BACKEND_URL}${url}`,
			defaultOptions,
		)

		// 2. 核心逻辑：拦截 401 未授权
		if (res.status === 401) {
			// 防止在登录页重复跳转
			if (router.currentRoute.value.path !== '/login') {
				router.push('/login')
			}
			return Promise.reject(new Error('未登录或登录已过期'))
		}

		// 3. 其他错误处理 (500 等)
		if (!res.ok) {
			const errorData = await res.json().catch(() => ({}))
			throw new Error(errorData.error || `HTTP Error: ${res.status}`)
		}

		return res.json() // 或返回 res，视你需求而定
	} catch (error) {
		// 网络错误等
		console.error('Request failed:', error)
		throw error
	}
}
