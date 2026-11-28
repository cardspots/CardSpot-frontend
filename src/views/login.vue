<template>
    <h1>登录</h1>
    <form @submit.prevent="handleSubmit" class="search-form">
        <m3e-form-field variant="outlined">
            <label slot="label" for="fld">邮箱</label>
            <input id="fld" v-model="email" type="text"/>
        </m3e-form-field>
        <m3e-form-field variant="outlined">
            <label slot="label" for="fld">密码</label>
            <input id="fld" v-model="passwd" type="password"/>
        </m3e-form-field>

        <m3e-button type="submit" :disabled="loading" variant="filled">
            {{ loading ? '提交中...' : '提交' }}
        </m3e-button>
    </form>
    <p v-if="message">{{message}}</p>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const email = ref('')
const passwd = ref('')

const message = ref('')
const loading = ref(false)

async function handleSubmit() {
    message.value = ''
    if (!email.value.trim() || !passwd.value.trim()) return//检测用户是否填了用户名和密码

    loading.value = true//开始让用户等待
    try{
        const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
                email: email.value,
                password: passwd.value
            })
        })

        const data = await res.json()//发送数据

        if (!res.ok) {
            // 后端返回失败数据
            message.value = data.error || '登录失败'
            console.warn(message.value)
            return
        }
        if (res.ok) {
            // 登录成功，看有没有 redirect 参数
            const redirectPath = route.query.redirect
            
            if (redirectPath) {
                // 如果有，说明是被拦截过来的，跳回原页面
                router.replace(redirectPath)
            } else {
                // 如果没有（用户自己主动点进来的），就跳去首页或个人主页
                router.replace('/') 
            }
        }
    } catch (e) {
        message.value = '网络错误，请稍后再试'
        console.error(e)
    } finally {
        loading.value = false
    }
}
</script>
