<script setup>
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { ref, onMounted, computed } from 'vue'

import { useDeviceType } from '@/utils/isMobie'
import { request } from '@/utils/request'

const { isMobile } = useDeviceType()
const route = useRoute()
const router = useRouter()

const usernames = ref(null)
const urlEnd = ref('')
async function getMe() {
	try {
		const username = route.params.username
		if (!username) urlEnd.value = ''
		else if (username) urlEnd.value = `/${username}`

		usernames.value = await request(`/profile${urlEnd.value}`)

		if (usernames.status === 401 && route.path !== '/login') {
			router.replace({
				path: '/login',
				// 把当前页面的完整路径（比如 /@HosinoNeko 或 /profile）作为参数带过去
				query: { redirect: route.fullPath },
			})
			return
		}
	} catch (e) {
		console.error(e)
	}
}

const avatorMobTb = computed(() => ({
	width: !isMobile.value ? '130px' : '90px',
	height: !isMobile.value ? '130px' : '90px',
}))
const h1MobiTb = computed(() => ({
	fontSize: !isMobile.value ? '' : '2em',
}))
const title = computed(() => ({
	flexDirection: !isMobile.value ? 'row' : 'column',
	justifyContent: !isMobile.value ? 'flex-start' : 'center',
}))

onMounted(getMe)
</script>

<template>
	<div class="profile-container">
		<div class="banner-area">
			<img
				src="https://pic1.afdiancdn.com/user/9ff156e0e0c711f1a55b5254001e7c00/common/3fdf12666f1ec5553f7ed93acd1a4482_w3965_h2974_s4359.jpeg?imageView2/1/w/1500/h/400"
				alt="banner"
			/>
		</div>
		<div class="profile">
			<div class="title" :style="title">
				<div class="avatar-wrapper" :style="avatorMobTb">
					<img
						src="https://avatars.githubusercontent.com/u/177436503?v=4"
						alt="avatar"
					/>
				</div>
				<div class="userName">
					<h1 :style="h1MobiTb">
						{{ usernames?.userProfile?.name }}
					</h1>
				</div>
			</div>
		</div>
	</div>

	<div class="center">
		<m3e-callout
			variant="tertiary"
			v-if="
				!usernames?.userProfile?.email_verify && usernames?.myself == 1
			"
		>
			<m3e-icon slot="icon" name="info"></m3e-icon>
			<span slot="label">注意！</span>
			<p>你尚未验证邮箱，请点击下方按钮进行验证！</p>
			<router-link
				:to="'/mail-verify'"
				custom
				v-slot="{ navigate, href }"
			>
				<m3e-button @click="navigate" :href="href" variant="filled"
					>验证邮箱</m3e-button
				>
			</router-link>
		</m3e-callout>

		<m3e-content-pane v-if="usernames?.myself == 1">
			<h2>投稿商家</h2>
			<p>投稿量：{{ usernames?.userAddedMerchant.length }} 份</p>
			<m3e-list variant="segmented">
				<router-link
					:to="`/merchant/${p.id}`"
					v-for="p in usernames?.userAddedMerchant"
					custom
					v-slot="{ navigate, href }"
				>
					<m3e-list-item @click="navigate" :href="href">
						<m3e-icon slot="leading" name="person"></m3e-icon>
						<span slot="overline">{{ p.city }}</span>
						{{ p.name }}
						<span slot="supporting-text">{{ p.address }}</span>
						<span slot="trailing"
							><!--之后可以添加热度啦、点赞数之类的--></span
						>
					</m3e-list-item>
				</router-link>
			</m3e-list>
		</m3e-content-pane>
	</div>

	<!--{{ usernames?.myself }} 这个是用来检测是否是自己的页面，方便用来添加修改个人信息按钮-->
</template>
<style scoped>
.profile-container {
	width: 100%;
	margin: 0 auto;
}

.banner-area {
	width: 100%;
	height: 30vh; /* 高度固定为屏幕高度的 30% */

	position: relative;
}

.banner-area > img {
	width: 100%;
	height: 100%;
	object-fit: cover; /* 保持比例缩放并裁切多余部分 */
	object-position: center; /* 裁切时从中心对齐，也可以设为 top */
	display: block; /* 消除图片底部的默认白边 */
}

.profile {
	background-color: var(--md-sys-color-on-tertiary);
	border-radius: 0 0 30px 30px;
	padding: 10px;
}
.title {
	display: flex;
	width: 90%;
	margin: 0 auto;
	align-items: center;
}

.title > .avatar-wrapper {
	/* 白色边框和圆角 */
	background-color: white; /* 防止透明头像透出背景 */
	border: 3px solid white;
	border-radius: 50%;
	corner-shape: squircle;
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
.title > .avatar-wrapper img {
	width: 100%;
	height: 100%;
	object-fit: cover;
	border-radius: 50%;
	corner-shape: squircle;
	display: block;
}
.title > .userName {
	margin-left: 20px;
}

.center {
	width: 90%;
	margin: 0 auto;
}
</style>
