<template>
	<form @submit.prevent="insertMerchantSumbit" class="formMain">
		<h1>投稿</h1>
		<h3>第一部分 - 基本信息</h3>
		<div class="form" :style="form">
			<!--商户名称-->
			<m3e-form-field variant="outlined">
				<label slot="label" for="name">商户名称</label>
				<input id="name" v-model="name" type="text" />
			</m3e-form-field>

			<!--是否是连锁品牌-->
			<m3e-form-field>
				<label slot="label" for="selectChain">商户类型</label>
				<m3e-select
					id="selectChain"
					@change="chain = $event.target.value"
				>
					<m3e-option :value="true">连锁品牌或加盟店</m3e-option>
					<m3e-option :value="false">独立运营</m3e-option>
				</m3e-select>
			</m3e-form-field>
			<!--如果是，那么品牌的名字是-->
			<m3e-form-field v-if="chain">
				<label slot="label" for="company">连锁品牌名称</label>
				<input id="company" v-model="SelComValue"/>
			</m3e-form-field>
			<m3e-autocomplete for="company" v-if="chain" @change="selectCompany($event.target.value)">
				<m3e-option
					v-for="p in SelComRes.company.results"
					:key="p.id"
					
					>{{ p.name }}</m3e-option
				>
			</m3e-autocomplete>

			<!--省份-->
			<m3e-form-field>
				<label slot="label" for="prov-menu">省份</label>
				<input id="prov-menu" v-model="prov" />
			</m3e-form-field>
			<m3e-autocomplete
				for="prov-menu"
				@change="selectProvince($event.target.value)"
			>
				<m3e-option
					v-for="p in provinces"
					:key="p"
					@click="selectProvince(p)"
				>
					{{ p }}
				</m3e-option>
			</m3e-autocomplete>

			<!--城市-->
			<m3e-form-field>
				<label slot="label" for="city-menu">城市</label>
				<input id="city-menu" v-model="city" />
			</m3e-form-field>
			<m3e-autocomplete
				for="city-menu"
				@change="selectCity($event.target.value)"
			>
				<m3e-option v-for="p in cities" :key="p" @click="selectCity(p)">
					{{ p }}
				</m3e-option>
			</m3e-autocomplete>

			<!--所在的县或者行政区-->
			<m3e-form-field>
				<label slot="label" for="dist-menu">县、区</label>
				<input id="dist-menu" v-model="district" />
			</m3e-form-field>
			<m3e-autocomplete
				for="dist-menu"
				@change="selectDist($event.target.value)"
			>
				<m3e-option
					v-for="p in districts"
					:key="p"
					@click="selectDist(p)"
				>
					{{ p }}
				</m3e-option>
			</m3e-autocomplete>

			<!--商户地址-->
			<m3e-form-field variant="outlined">
				<label slot="label" for="address">地址</label>
				<input id="address" v-model="inputAddress" type="text" />
			</m3e-form-field>

			<m3e-button
				:disabled="searchLoading"
				variant="filled"
				@click="searchMerchant(prov, city, district, inputAddress)"
			>
				{{ searchLoading ? '检索中...' : '检索' }}
			</m3e-button>
		</div>
		<div class="form" :style="form" v-if="searchResData">
			<m3e-form-field>
				<label slot="label" for="searched">搜索结果</label>
				<m3e-select
					id="searched"
					@change="setMarchantGeographyData($event.target.value)"
				>
					<m3e-option
						v-for="(p, i) in searchResData.pois"
						:key="p"
						:value="i"
					>
						{{ p.name }} — 地址：{{ p.address }}
					</m3e-option>
				</m3e-select>
			</m3e-form-field>
		</div>

		<h3>第二部分 - 受支持内容</h3>
		<div class="form" :style="form">
			<!--是否支持自助刷卡-->
			<m3e-form-field>
				<label slot="label" for="selfServ">自助刷卡</label>
				<m3e-select
					for="selfServ"
					@change="selfService = $event.target.value"
				>
					<m3e-option :value="true">支持</m3e-option>
					<m3e-option :value="false">不支持</m3e-option>
				</m3e-select>
			</m3e-form-field>
		</div>
		<div id="turnstile-container"></div>
		<p v-if="SumbitMessage">{{ SumbitMessage }}</p>
		<m3e-button type="submit" :disabled="SumbitLoading" variant="filled">
			{{ SumbitLoading ? '提交中...' : '提交' }}
		</m3e-button>
	</form>
</template>

<script setup>
import { request } from '@/utils/request'
import { useDeviceType } from '@/utils/isMobie'
import { useTurnstile } from '@/utils/useTurnstile.js' //cf机器人
import { watch } from 'vue'

import { ref, computed, onMounted } from 'vue'
import { pca } from 'cn-division'

const { isMobile } = useDeviceType()
const {
	// CLOUDFLARE TURNSTILE
	token: turnstileToken,
	CFloading,
	error,
} = useTurnstile('0x4AAAAAAGSUy1AZ7yfsf6hK') //前端进行cf机器人验证

// 提交表单是否为连锁店，用于控制company_id是否显示
const chain = ref(false)

//提交到后端的表单资料，行政区三兄弟，因为需要一些处理所以放前面了
const prov = ref('')
const city = ref('')
const district = ref('')

const form = computed(() => ({
	justifyContent: !isMobile.value ? 'space-between' : 'center',
}))

// 省份列表
const provinces = computed(() => Object.keys(pca))

// 城市列表：选了省才有
const cities = computed(() =>
	prov.value && pca[prov.value] ? Object.keys(pca[prov.value]) : [],
)

// 区县列表：选了市才有
const districts = computed(() =>
	prov.value && city.value && pca[prov.value]?.[city.value]
		? pca[prov.value][city.value]
		: [],
)

function selectProvince(name) {
	prov.value = name
	city.value = '' // 换省清空市
	district.value = '' // 换省清空区
}

function selectCity(name) {
	city.value = name
	district.value = '' // 换市清空区
}

function selectDist(name) {
	district.value = name
}

//表单，提交到后端的内容，不包括行政区三兄弟
const name = ref('')
//const company_id = ref('')
const inputAddress = ref('')
const address = ref('')
const selfService = ref(false)
const lng = ref('')
const lat = ref('')

//查询商家 fetch高德地图
const searchLoading = ref(false)
const searchResData = ref(null)
const amapKey = 'f56b5a59e52f3e5ac764134e505eb361'
async function searchMerchant(prov, city, district, address) {
	if (!address.trim()) {
		SumbitMessage.value = '请输入商户地址'
		return
	}
	searchLoading.value = true
	try {
		const params = new URLSearchParams({
			keywords: address,
			city,
			key: amapKey,
			offset: '20',
			page: '1',
			extensions: 'all',
		})
		const response = await fetch(
			`https://restapi.amap.com/v3/place/text?${params}`,
		)
		if (!response.ok) {
			throw new Error(`HTTP ${response.status}`)
		}
		const data = await response.json()
		if (data.status !== '1') {
			throw new Error(data.info)
		}
		searchResData.value = data
	} catch (err) {
		console.error(err)
		SumbitMessage.value = '地图检索失败：' + err.message
	} finally {
		searchLoading.value = false
	}
}

function setMarchantGeographyData(poiId) {
	const location = searchResData.value.pois[poiId].location
	const [lngStr, latStr] = location.split(',')
	lat.value = latStr.trim()
	lng.value = lngStr.trim()
	address.value = searchResData.value.pois[poiId].address
}

//获取连锁品牌的函数的状态
const SelComMessage = ref('')
const SelComRes = ref({ company: { results: [] } })
const SelComValue = ref('')

const company_id = computed(() => {
	const company = SelComRes.value.company.results.find(
		p => p.name === SelComValue.value.trim()
	)

	return company?.id ?? ''
})
// 当用户选择了品牌就更新
function selectCompany(company) {
	console.log('SELECT COMPANY:', company)

	SelComValue.value = company
	
	console.log('设置 company_id:', company_id.value)
}
//从后端获取品牌list
async function getCompany() {
	SelComMessage.value = ''
	SelComRes.value = await request('/data/sel/company', { method: 'GET' })
}




// 提交后端的函数的状态
const SumbitMessage = ref('')
const SumbitLoading = ref(false)

async function insertMerchantSumbit() {
	SumbitMessage.value = ''

	SumbitLoading.value = true //开始让用户等待，以下代码应该要post 后端
	console.log(
		'name:' + name.value,
		';company_id:' + company_id.value,
		';输入的address:' + inputAddress.value,
		';最终address:' + address.value,
		';selfService:' + selfService.value,
		';lng:' + lng.value,
		';lat:' + lat.value,
	)

	try {
		const result = await request(`/data/ins`, {
			method: 'POST',
			body: JSON.stringify({
				name:name.value,
				company_id: company_id.value,
				address:address.value,
				selfService:selfService.value,
				lng:lng.value,
				lat:lat.value,
				turnstileToken: turnstileToken.value,
			}),
		})
		if(result) {
			SumbitLoading.value = false
			SumbitMessage.value = '投稿成功'
		}
	} catch(e) {
		SumbitMessage.value = e
		SumbitLoading.value = false
	}
}

//用户打开页面就获取连锁品牌表
onMounted(getCompany)
</script>

<style scoped>
.formMain {
	display: flex;
	flex-direction: column;
	align-items: center;
}
.formMain .form {
	width: 60%;
	display: flex;
	flex-direction: row;
	flex-wrap: wrap;
	align-items: center;
	margin: 5px 0;
}
.formMain .form * {
	flex: 1;
	margin: 0 5px;
}
</style>
