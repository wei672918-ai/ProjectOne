<script setup>
import { ref, onMounted, nextTick, computed, watch } from 'vue'
import { calculateAllRisks } from '@/utils/calculateRisk.js'
import { storeToRefs } from 'pinia'
import { useRiskSettingsStore } from '@/stores/riskSettings'
import { useFavoritesStore } from '@/stores/favorites'
import defaultImg from '@/assets/default.svg'

// 获取全局设置
const riskStore = useRiskSettingsStore()
const { isStrictMode } = storeToRefs(riskStore)

// 获取收藏状态
const favStore = useFavoritesStore()

const animation_TNB = ref(null)
const animation_DDJ = ref(null)
const animation_JZ = ref(null)

// 防抖锁
const isClickLocked = ref(false)

const setTop = (animationRef, riskValue) => {
  if (!animationRef.value) return
  if (riskValue === null) {
    animationRef.value.style.top = '0%'
    return
  }
  const topPercent = 100 - riskValue
  animationRef.value.style.top = `${topPercent}%`
}

const props = defineProps({
  food: {
    type: Object,
    default: () => ({}),
  },
})

const isFav = computed(() => favStore.isFavorite(props.food.id || props.food.foodId))

const handleFavClick = (e) => {
  e.stopPropagation()
  if (isClickLocked.value) return
  isClickLocked.value = true
  favStore.toggleFavorite(props.food)
  setTimeout(() => {
    isClickLocked.value = false
  }, 500)
}

const risk = computed(() => {
  return calculateAllRisks(props.food, isStrictMode.value)
})

watch(
  risk,
  (newRisk) => {
    nextTick(() => {
      setTop(animation_TNB, newRisk.diabetes)
      setTop(animation_DDJ, newRisk.acne)
      setTop(animation_JZ, newRisk.fat_loss)
    })
  },
  { deep: true, immediate: false },
)

onMounted(async () => {
  await nextTick()
  setTop(animation_TNB, risk.value.diabetes)
  setTop(animation_DDJ, risk.value.acne)
  setTop(animation_JZ, risk.value.fat_loss)
})
</script>

<template>
  <div class="foodsCard" :data-id="food.id">
    <div class="fav-btn" :class="{ active: isFav, locked: isClickLocked }" @click="handleFavClick">
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M12.62 20.81C12.28 20.93 11.72 20.93 11.38 20.81C8.48 19.82 2 15.69 2 8.69C2 5.6 4.49 3.1 7.56 3.1C9.38 3.1 10.99 3.98 12 5.34C13.01 3.98 14.63 3.1 16.44 3.1C19.51 3.1 22 5.6 22 8.69C22 15.69 15.52 19.82 12.62 20.81Z"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </div>

    <div class="card-top">
      <div class="foodsImg"><img :src="food.cover || defaultImg" alt="" /></div>
    </div>

    <div class="card-middle">
      <div class="p_foodsName">{{ food.name }}</div>
    </div>

    <div class="dangerCoefficient">
      <div class="dangerFor_Item">
        <div class="dangergragh">
          <div
            class="dangerAnimation"
            :class="{
              dangerBlack: risk.diabetes === null,
              dangerGreen: risk.diabetes !== null && risk.diabetes <= 5,
              dangerBlue: risk.diabetes > 5 && risk.diabetes <= 20,
              dangerYellow: risk.diabetes > 20 && risk.diabetes <= 50,
              dangerRed: risk.diabetes > 50,
            }"
            ref="animation_TNB"
          ></div>
        </div>
        <div class="dangerLabel">
          <span class="label">糖尿病</span>
          <span v-if="risk.diabetes !== null" class="value">{{ risk.diabetes }}%</span>
          <span v-else class="text-no-data">未知</span>
        </div>
      </div>

      <div class="dangerFor_Item">
        <div class="dangergragh">
          <div
            class="dangerAnimation"
            :class="{
              dangerBlack: risk.acne === null,
              dangerGreen: risk.acne !== null && risk.acne <= 5,
              dangerBlue: risk.acne > 5 && risk.acne <= 20,
              dangerYellow: risk.acne > 20 && risk.acne <= 50,
              dangerRed: risk.acne > 50,
            }"
            ref="animation_DDJ"
          ></div>
        </div>
        <div class="dangerLabel">
          <span class="label">痘痘肌</span>
          <span v-if="risk.acne !== null" class="value">{{ risk.acne }}%</span>
          <span v-else class="text-no-data">未知</span>
        </div>
      </div>

      <div class="dangerFor_Item">
        <div class="dangergragh">
          <div
            class="dangerAnimation"
            :class="{
              dangerBlack: risk.fat_loss === null,
              dangerGreen: risk.fat_loss !== null && risk.fat_loss <= 5,
              dangerBlue: risk.fat_loss > 5 && risk.fat_loss <= 20,
              dangerYellow: risk.fat_loss > 20 && risk.fat_loss <= 50,
              dangerRed: risk.fat_loss > 50,
            }"
            ref="animation_JZ"
          ></div>
        </div>
        <div class="dangerLabel">
          <span class="label">减脂</span>
          <span v-if="risk.fat_loss !== null" class="value">{{ risk.fat_loss }}%</span>
          <span v-else class="text-no-data">未知</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.foodsCard {
  position: relative;
  width: 100%;

  /* 🔥🔥🔥 核心修复：找回丢失的 Flex 布局，保证内部格式不乱 */
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  aspect-ratio: 0.8;
  cursor: pointer;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  padding-bottom: 8px;

  /* 平滑过渡 */
  transition:
    transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.3s ease;

  /* 1. 扫光动画的白光 */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 50%;
    height: 100%;
    background: linear-gradient(
      to right,
      rgba(255, 255, 255, 0) 0%,
      rgba(255, 255, 255, 0.3) 50%,
      rgba(255, 255, 255, 0) 100%
    );
    transform: skewX(-25deg);
    z-index: 10;
    pointer-events: none;
    transition: left 0s;
  }

  /* 2. 🔥 新增：渐变边框 (使用遮罩技术，不占用 1px 空间，不改变布局) */
  &::after {
    content: '';
    position: absolute;
    inset: 0; /* 铺满整个卡片 */
    border-radius: 12px;
    padding: 3px; /* 边框宽度 */

    /* 渐变色：清新的绿到蓝，呼应主题 */
    background: linear-gradient(135deg, #42d392, #0e874d, #2196f3);
    mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    /* 遮罩魔法：只显示 padding 区域 */
    -webkit-mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;

    opacity: 0; /* 默认隐藏 */
    transition: opacity 0.3s ease;
    pointer-events: none;
    z-index: 11;
  }

  .fav-btn {
    position: absolute;
    top: 6px;
    right: 6px;
    width: 26px;
    height: 26px;
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(2px);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 20;
    color: #ccc;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
    transition: all 0.3s;
    cursor: pointer;
    svg {
      width: 14px;
      height: 14px;
      fill: transparent;
      transition: all 0.3s;
    }
    &:hover {
      transform: scale(1.1);
      color: #ff7875;
    }
    &.active {
      color: #ff4d4f;
      svg {
        fill: #ff4d4f;
      }
      animation: heartBeat 0.4s ease-in-out;
    }
    &.locked {
      cursor: wait;
    }
  }
}

/* 🔥 仅在电脑端生效的悬停特效 (防止手机端乱闪) */
@media (min-width: 769px) {
  .foodsCard:hover {
    transform: translateY(-8px);
    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12);

    /* 触发白光扫过 */
    &::before {
      left: 150%;
      transition: left 0.7s ease-in-out;
    }

    /* 触发渐变边框显现 */
    &::after {
      opacity: 1;
    }
  }
}

/* --- 下方为您原有的完美布局参数，严格保持不变 --- */
.card-top {
  width: 100%;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-top: 10px;
  .foodsImg {
    width: 100px;
    height: 100px;
    max-width: 70%;
    aspect-ratio: 1/1;
    border-radius: 50%;
    overflow: hidden;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
}

.card-middle {
  width: 100%;
  text-align: center;
  padding: 4px 5px;
  box-sizing: border-box;
  z-index: 2;
  .p_foodsName {
    font-family: 'Xingshu', 'PingFang SC', sans-serif;
    font-size: 16px;
    font-weight: bold;
    color: #333;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.4;
  }
}

.dangerCoefficient {
  width: 100%;
  display: flex;
  justify-content: space-evenly;
  padding: 0 4px;
  box-sizing: border-box;
  margin-bottom: 4px;

  .dangerFor_Item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 0;
    padding: 0 2px;

    .dangergragh {
      position: relative;
      width: 90%;
      max-width: 120px;
      min-width: 30px;
      margin: 0 auto 2px;
      aspect-ratio: 1/1;
      flex-shrink: 0;
      border-radius: 50%;
      border: 1px solid rgba(0, 0, 0, 0.05);
      overflow: hidden;
      background-color: #f9f9f9;

      .dangerAnimation {
        position: absolute;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 1;
      }
      .dangerAnimation::after,
      .dangerAnimation::before {
        content: '';
        position: absolute;
        top: 0;
        left: 50%;
        transform: translate(-50%, -60%);
        width: 180%;
        padding-bottom: 180%;
        border-radius: 45%;
        animation: waveRotate 8s infinite linear;
        opacity: 0.5;
      }
      .dangerAnimation::before {
        width: 170%;
        padding-bottom: 170%;
        border-radius: 42%;
        animation: waveRotate 10s infinite linear reverse;
        opacity: 0.8;
      }

      .dangerAnimation.dangerBlack::before,
      .dangerAnimation.dangerBlack::after {
        background-color: #34495e;
        animation: none;
        border-radius: 0;
        width: 200%;
        padding-bottom: 200%;
      }
      .dangerAnimation.dangerGreen::before {
        background-color: #0e874d;
      }
      .dangerAnimation.dangerGreen::after {
        background-color: rgba(14, 135, 77, 0.4);
      }
      .dangerAnimation.dangerBlue::before {
        background-color: #2196f3;
      }
      .dangerAnimation.dangerBlue::after {
        background-color: rgba(33, 150, 243, 0.4);
      }
      .dangerAnimation.dangerYellow::before {
        background-color: #fbc02d;
      }
      .dangerAnimation.dangerYellow::after {
        background-color: rgba(251, 192, 45, 0.4);
      }
      .dangerAnimation.dangerRed::before {
        background-color: #e53935;
      }
      .dangerAnimation.dangerRed::after {
        background-color: rgba(229, 57, 53, 0.4);
      }
    }

    .dangerLabel {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 100%;
      .label {
        font-size: 10px;
        color: #999;
        transform: scale(0.8);
        white-space: nowrap;
        margin-bottom: -2px;
      }
      .value {
        font-size: 11px;
        font-weight: 700;
        color: #333;
        font-family: 'Helvetica Neue', Arial, sans-serif;
      }
      .text-no-data {
        font-size: 10px;
        color: #ccc;
        transform: scale(0.8);
      }
    }
  }
}

@keyframes waveRotate {
  from {
    transform: translate(-50%, 0%) rotate(0deg);
  }
  to {
    transform: translate(-50%, 0%) rotate(360deg);
  }
}
@keyframes heartBeat {
  0%,
  100% {
    transform: scale(1);
  }
  25%,
  75% {
    transform: scale(1.2);
  }
  50% {
    transform: scale(0.95);
  }
}
@media (max-width: 768px) {
  .foodsCard {
    aspect-ratio: 1/1.4;
  }
}
</style>
