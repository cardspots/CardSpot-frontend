<script setup>
import { useRoute, useRouter } from 'vue-router'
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
const tcMobiTb = computed(() => ({
	height: !isMobile.value ? '70px' : '50px',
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
			<div class="avatar-wrapper" :style="avatorMobTb">
				<img
					src="https://avatars.githubusercontent.com/u/177436503?v=4"
					alt="avatar"
				/>
				<div class="userName">
					<h1 :style="h1MobiTb">
						{{ usernames?.userProfile?.name }}
					</h1>
				</div>
			</div>
		</div>
	</div>
	<div :style="tcMobiTb"></div>
	{{ usernames?.myself }}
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

.avatar-wrapper {
	position: absolute;
	bottom: 0;
	transform: translateY(-50%);

	/* 头像尺寸：通常为 120px - 140px */
	width: 130px;
	height: 130px;

	/* 位置：左侧距边缘 15px，往下溢出 Banner 一半 */
	top: 30vh; /* 130px 的一半 */
	left: 30px;

	/*display*/
	display: flex;
	flex-direction: row;
	align-items: flex-end;

	/* 白色边框和圆角 */
	background-color: white; /* 防止透明头像透出背景 */
	border: 4px solid white;
	border-radius: 50%;
	corner-shape: squircle;
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
	z-index: 10; /* 确保头像在最上层 */
}
.avatar-wrapper img {
	width: 100%;
	height: 100%;
	object-fit: cover;
	border-radius: 50%;
	corner-shape: squircle;
	display: block;
}
.avatar-wrapper .userName {
	margin-left: 20px;
}
.avatar-wrapper .userName h1 {
	margin-bottom: 0;
}
</style>
