<template>
	<h1>邮箱验证</h1>
	<p>在投稿之前，请验证你的邮箱</p>
	<div id="turnstile-container"></div>
	<form @submit.prevent="verifyCode()">
		<m3e-form-field variant="outlined">
			<label slot="label" for="code">请输入验证码</label>
			<input id="code" v-model="code" type="text" />
		</m3e-form-field>
		<m3e-button
			:disabled="sendLoading"
			variant="filled"
			@click="sendCodeSend()"
		>
			{{ sendLoading ? sendingButtonStatus : '发送验证码' }}
		</m3e-button>
		<m3e-button type="submit" :disabled="verifyLoading" variant="filled">
			{{ verifyLoading ? '验证中' : '验证邮箱' }}
		</m3e-button>
	</form>
	<p>{{ sendMessage }}</p>
	<p>{{ verifyMessage }}</p>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useTurnstile } from '@/utils/useTurnstile.js' //cf机器人
import { request } from '@/utils/request.js'

const {
	// CLOUDFLARE TURNSTILE
	token: turnstileToken,
	CFloading,
	error,
} = useTurnstile('0x4AAAAAAGSUy1AZ7yfsf6hK') //前端进行cf机器人验证

let timer = null
const timeRemain = ref(0)
const sendingButtonStatus = ref('发送邮件中')
function timing() {
	if (timer) return
	timeRemain.value = 60
	timer = setInterval(() => {
		sendingButtonStatus.value = `${timeRemain.value}秒后重试`
		timeRemain.value--

		if (timeRemain.value <= 0) {
			clearInterval(timer)
			sendLoading.value = false
			sendingButtonStatus.value = '发送邮件中'
			timer = null
		}
	}, 1000)
}

//发送验证码函数
const sendLoading = ref(false)
const sendMessage = ref('')
async function sendCodeSend() {
	sendMessage.value = ''
	sendLoading.value = true

	try {
		const result = await request(`/auth/mail-verify/send`, {
			method: 'POST',
			body: JSON.stringify({
				turnstileToken: turnstileToken.value,
			}),
		})
		if (result.ok) {
			sendMessage.value = '已发送到您的注册邮箱，请查收。'
			timing()
			return
		}
	} catch (e) {
		sendLoading.value = false
		sendMessage.value = e
		console.error('fuck!发生未理解错误：' + e)
	}
}

const code = ref('') //验证码本码
const verifyLoading = ref(false)
const verifyMessage = ref('')
async function verifyCode() {
	verifyLoading.value = true
	verifyMessage.value = ''
	try {
		const result = await request(`/auth/mail-verify/verify`, {
			method: 'POST',
			body: code.value,
		})
		if (result.ok) {
			verifyMessage.value = result.message
			verifyLoading.value = false
		}
	} catch (e) {
		verifyLoading.value = false
		verifyMessage.value = result.error
	}
}
</script>
