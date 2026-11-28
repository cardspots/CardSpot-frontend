<script setup>
import { computed } from 'vue'
import { useDeviceType } from '@/utils/isMobie'
const { isMobile } = useDeviceType()

const tcMobiTb = computed(() => ({
	marginTop: !isMobile.value ? '10em' : '50px',
}))
const bannerMobiTb = computed(() => ({
	padding: !isMobile.value ? '0 8em' : '0 2em',
}))
</script>
<template>
	<div class="banner" :style="bannerMobiTb">
		<div class="title" :style="tcMobiTb">
			<h1>CardSpot</h1>
			<p>你的卡，能在哪里刷？</p>
		</div>
		<div class="buttonGroup">
			<RouterLink to="/reg" custom v-slot="{ navigate, href }">
				<m3e-button variant="filled" size="medium" @click="navigate"
					>注册</m3e-button
				>
			</RouterLink>
			<RouterLink to="/login" custom v-slot="{ navigate, href }">
				<m3e-button variant="elevated" size="medium" @click="navigate"
					>登录</m3e-button
				>
			</RouterLink>
		</div>
	</div>
</template>
<style scoped>
.banner {
	padding: 0 8em;
	height: 50vh;
}
.banner .title {
	margin-bottom: 1em;
}
.banner .title h1 {
	font-size: 4em;
	margin-bottom: 0;
}
.banner .title p {
	margin-top: 0;
	font-size: 1.5em;
}
.banner .buttonGroup m3e-button {
	margin: 0 20px 0 0;
}
</style>
