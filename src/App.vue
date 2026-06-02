<script setup>
// import { getForCode, getForName } from './apis/getFoodsInfo'
// import { ref } from 'vue'

// const q = ref('')
// const code = ref('')

// const getq = async () => {
//   const res = await getForName(q.value)
//   //  return
//   console.log(res.data)
// }
// const getcode = async () => {
//   const res = await getForCode(code.value)
//   console.log(res.data)
// }
</script>

<template>
  <!-- <input v-model="q" type="text" />
  <button @click="getq">按名称获取食物信息</button>
  <input v-model="code" type="text" />
  <button @click="getcode">按代码获取食物信息</button>-->
  <router-view></router-view>
</template>

<style lang="scss">
//导入行书
@font-face {
  font-family: 'Xingshu'; // 必填：自定义字体名称（后续使用时引用）
  src: url('@/fonts/Xingshu.woff2') format('woff2'); // 必填：字体文件路径 + 格式声明
  font-weight: normal;
  font-style: normal;
}
// 导入瘦金体
@font-face {
  font-family: 'ShouJin';
  src: url('@/fonts/ShouJin.woff2') format('woff2');
  font-weight: normal;
  font-style: normal;
}
#app {
  padding-top: 35px;
}
</style>
