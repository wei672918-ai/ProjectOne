<script setup>
import defaultImg from '@/assets/default.svg'

defineProps({
  food: {
    type: Object,
    default: () => ({
      id: 0,
      name: '未知食物',
      cover: '',
    }),
  },
})

const handleImgError = (e) => {
  if (e.target.src !== defaultImg) {
    e.target.src = defaultImg
  }
}
</script>

<template>
  <div class="result-card" :data-id="food.id">
    <!-- 1. 图片层：占满整个卡片 -->
    <div class="image-layer">
      <img :src="food.cover || defaultImg" alt="food" @error="handleImgError" loading="lazy" />
      <!-- 渐变遮罩：确保文字在浅色图片上也能看清 -->
      <div class="overlay-gradient"></div>
    </div>

    <!-- 2. 信息层：底部悬浮毛玻璃 -->
    <div class="info-layer">
      <h3 class="food-name">{{ food.name }}</h3>
      <!-- 如果有热量数据，也可以展示在这里 -->
      <span class="sub-info" v-if="food.calory">{{ food.calory }} 千卡</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.result-card {
  position: relative;
  width: 100%;
  /* 调整长宽比：4:3 看起来比 1:1 更像一张标准的“卡片”，更优雅 */
  aspect-ratio: 3/4;
  background: #f0f2f5;
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  transform: translateZ(0); /* 开启硬件加速 */

  /* --- 悬停效果 --- */
  &:hover {
    transform: translateY(-6px);
    box-shadow: 0 15px 30px rgba(0, 0, 0, 0.15);

    .image-layer img {
      transform: scale(1.1); /* 图片缓慢放大 */
    }

    .info-layer {
      background: rgba(255, 255, 255, 0.95); /* 文字背景变实 */
      transform: translateY(0);
    }
  }

  /* 1. 图片层 */
  .image-layer {
    width: 100%;
    height: 100%;
    position: relative;
    overflow: hidden;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover; /* 关键：填满容器，不留白 */
      transition: transform 0.6s ease; /* 平滑放大 */
    }

    /* 底部渐变遮罩，防止白字在白图上看不清 */
    .overlay-gradient {
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 50%;
      background: linear-gradient(to top, rgba(0, 0, 0, 0.4) 0%, transparent 100%);
      opacity: 0.6;
      transition: opacity 0.3s;
    }
  }

  /* 2. 信息层 */
  .info-layer {
    position: absolute;
    bottom: 12px;
    left: 12px;
    right: 12px;
    background: rgba(255, 255, 255, 0.85); /* 默认半透明白 */
    backdrop-filter: blur(8px);
    padding: 12px 16px;
    border-radius: 12px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
    transition:
      background 0.3s,
      transform 0.3s;

    /* 可选：让卡片初始稍微下沉一点点，hover时弹上来 */
    /* transform: translateY(4px); */

    .food-name {
      margin: 0;
      font-family: 'Xingshu', cursive, serif; /* 标题用行书 */
      font-size: 22px;
      color: #1a1a1a;
      line-height: 1.2;
      font-weight: 600;
      /* 文本溢出省略 */
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .sub-info {
      font-size: 12px;
      color: #666;
      margin-top: 4px;
      font-weight: 500;
      font-family: -apple-system, sans-serif;
    }
  }
}
</style>
