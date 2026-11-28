

<template>
    <h1>注册</h1>
    <form @submit.prevent="handleSubmit" class="search-form">
        <m3e-form-field variant="outlined">
            <label slot="label" for="fld">用户名</label>
            <input id="fld" v-model="name" type="text"/>
        </m3e-form-field>
        <m3e-form-field variant="outlined">
            <label slot="label" for="fld">邮箱</label>
            <input id="fld" v-model="email" type="text"/>
        </m3e-form-field>
        <m3e-form-field variant="outlined">
            <label slot="label" for="fld">密码</label>
            <input id="fld" v-model="passwd" type="text"/>
        </m3e-form-field>
        <m3e-form-field variant="outlined">
            <label slot="label" for="fld">确认密码</label>
            <input id="fld" v-model="passwd_verify" type="text"/>
        </m3e-form-field>
        <button type="submit" :disabled="loading">
            {{ loading ? '提交中...' : '提交' }}
        </button>
    </form>
    <p v-if="message">{{message}}</p>

    <div id="turnstile-container"></div>
</template>

<script setup>
import { ref } from 'vue'

import { useTurnstile } from '@/utils/useTurnstile.js'

const name = ref('')
const email = ref('')
const passwd = ref('')
const passwd_verify = ref('')

const message = ref('')
const loading = ref(false)

const {// CLOUDFLARE TURNSTILE
    token: turnstileToken,
    CFloading,
    error
} = useTurnstile('0x4AAAAAAGSUy1AZ7yfsf6hK')

async function handleSubmit() {
    message.value = ''
    if (!email.value.trim() || !passwd.value.trim()) return//检测用户是否填了用户名和密码
    if(passwd_verify.value !== passwd.value) {
        message.value = '两次输入的密码不一致'
        return
    }

    loading.value = true//开始让用户等待
    try{
        const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/reg`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: name.value,
                email: email.value,
                password: passwd.value,
                turnstileToken: turnstileToken.value
            })
        })

        const data = await res.json()//发送数据

        console.log('Register response:', res.status, data)
        message.value = data.error || '註冊完成'

        if (!res.ok) {
            // 后端返回失败数据
            message.value = data.error || '注册失败'
            console.warn(message.value)
            return
        }
        if(res.ok) {
            message.value = '注册成功，请重新登录'
            //后面还有加cookie等操作
        }
    } catch (e) {
        message.value = e || '网络错误，请稍后再试'
        console.error(e)
    } finally {
        loading.value = false
    }
}
</script>
