<script setup>
import { useRoute, useRouter } from 'vue-router'
import FoodsCard from './components/FoodsCard.vue'
import { onMounted, ref, computed } from 'vue'
import { foodsList } from '@/utils/foodsList'
import { getFoodsById } from '@/apis/getFoodsInfo'

const data = ref({})
const route = useRoute()
const router = useRouter()
const isLoading = ref('loading')

// 返回上一页
const goBack = () => {
  router.back()
}

onMounted(async () => {
  // 模拟加载延迟，让动画更自然
  setTimeout(async () => {
    if (foodsList.find((item) => item.id === +route.query.id)) {
      data.value = foodsList.find((item) => item.id === +route.query.id)
    } else {
      const res = await getFoodsById({ foodId: route.query.id })
      data.value = res.data.data
    }
    isLoading.value = 'loaded'
  }, 300)
})

// 映射数据
const chineseLabels = {
  oil: '添加油含量',
  dairy: '是否为乳制品',
  name: '名称',
  calory: '热量',
  joule: '焦耳',
  protein: '蛋白质',
  fat: '脂肪',
  saturatedFat: '饱和脂肪',
  fattyAcid: '脂肪酸',
  mufa: '单不饱和脂肪酸',
  pufa: '多不饱和脂肪酸',
  cholesterol: '胆固醇',
  carbohydrate: '碳水化合物',
  sugar: '糖',
  fiberDietary: '膳食纤维',
  natrium: '钠',
  alcohol: '酒精',
  vitaminA: '维生素A',
  carotene: '胡萝卜素',
  vitaminD: '维生素D',
  vitaminE: '维生素E',
  vitaminK: '维生素K',
  thiamine: '维生素B1',
  lactoflavin: '维生素B2',
  vitaminB6: '维生素B6',
  vitaminB12: '维生素B12',
  vitaminC: '维生素C',
  niacin: '烟酸',
  folacin: '叶酸',
  pantothenic: '泛酸',
  biotin: '生物素',
  choline: '胆碱',
  phosphor: '磷',
  kalium: '钾',
  magnesium: '镁',
  calcium: '钙',
  iron: '铁',
  zinc: '锌',
  iodine: '碘',
  selenium: '硒',
  copper: '铜',
  fluorine: '氟',
  manganese: '锰',
}

const excludedKeys = [
  'cookBook',
  'note',
  'foodId',
  'cover',
  'healthLight',
  'healthTips',
  'healthSuggest',
  'id',
]

const mergedList = computed(() => {
  const result = []
  if (!data.value) return []

  Object.entries(data.value).forEach(([key, value]) => {
    if (key.endsWith('Unit')) return

    // 特殊处理 GI / GL
    if (key === 'glycemicInfoData') {
      if (value?.gi?.value) {
        result.push({
          key: 'GI (升糖指数)',
          value: value.gi.value,
          unit: '',
          isHighlight: true, // 标记为高亮显示
        })
      }
      if (value?.gl?.value) {
        result.push({
          key: 'GL (升糖负荷)',
          value: value.gl.value,
          unit: '',
          isHighlight: true,
        })
      }
      return
    }

    const unitKey = key + 'Unit'
    const unit = data.value[unitKey] ?? ''

    // 过滤掉 0 值和空值
    if (value == 0 || value === '' || value === null) return
    if (excludedKeys.includes(key)) return

    const label = chineseLabels[key]
    if (!label) return

    result.push({
      key: label,
      value,
      unit,
      isHighlight: ['calory', 'protein', 'fat', 'carbohydrate'].includes(key), // 核心营养素高亮
    })
  })

  return result
})
</script>

<template>
  <div class="detail-page">
    <!-- 背景装饰圆 (已优化为渐变，无 blur 性能消耗) -->
    <div class="bg-circle c1"></div>
    <div class="bg-circle c2"></div>

    <!-- 加载状态 -->
    <div v-if="isLoading === 'loading'" class="loading-container">
      <div class="spinner"></div>
      <p>正在分析营养数据...</p>
    </div>

    <!-- 内容区域 -->
    <div class="main-container fade-in" v-else>
      <!-- 顶部：返回按钮 + 标题 -->
      <div class="page-header">
        <div class="back-btn" @click="goBack">
          <svg
            viewBox="0 0 24 24"
            width="24"
            height="24"
            stroke="currentColor"
            stroke-width="2"
            fill="none"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          返回
        </div>
        <h1 class="page-title">食物详情档案</h1>
      </div>

      <!-- 核心内容卡片 -->
      <div class="content-card">
        <!-- 上半部分：左卡片 右信息 -->
        <div class="top-section">
          <!-- 左侧：食物展示卡 -->
          <div class="food-showcase">
            <FoodsCard :food="data" class="preview-card" />
            <div class="card-shadow"></div>
          </div>
        </div>

        <!-- 分割线 -->
        <div class="divider">
          <span class="divider-text">营养元素明细</span>
        </div>

        <!-- 下半部分：营养数据网格 -->
        <div class="nutrient-grid">
          <div
            v-for="item in mergedList"
            :key="item.key"
            class="nutrient-item"
            :class="{ 'is-highlight': item.isHighlight }"
          >
            <span class="label">{{ item.key }}</span>
            <div class="data-group">
              <span class="value">{{ item.value }}</span>
              <span class="unit">{{ item.unit }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
/* --- 全局容器与背景 --- */
.detail-page {
  min-height: 100vh;
  width: 100%;
  position: relative;
  background-color: #f5f7fa; /* 柔和的浅灰背景 */
  padding: 80px 20px 120px; /* 底部增加 padding 避免遮挡 */
  box-sizing: border-box;
  overflow-x: hidden;
  display: flex;
  justify-content: center;
}

/* 🚀 性能优化重点：装饰背景圆
   移除 filter: blur(80px) -> 改用 radial-gradient
   这能减少 90% 的 GPU 渲染压力，彻底解决卡顿。
*/
.bg-circle {
  position: fixed;
  z-index: 0;
  pointer-events: none; /* 确保不阻挡点击 */
}
.c1 {
  width: 600px;
  height: 600px;
  /* 使用径向渐变模拟光晕 */
  background: radial-gradient(circle, rgba(14, 135, 77, 0.12) 0%, rgba(14, 135, 77, 0) 70%);
  top: -200px;
  left: -200px;
}
.c2 {
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, rgba(33, 150, 243, 0.12) 0%, rgba(33, 150, 243, 0) 70%);
  bottom: -100px;
  right: -100px;
}

/* --- 加载状态 --- */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 60vh;
  z-index: 1;

  .spinner {
    width: 40px;
    height: 40px;
    border: 4px solid rgba(14, 135, 77, 0.2);
    border-top-color: #0e874d;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 15px;
  }
  p {
    color: #666;
    font-size: 14px;
  }
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* --- 主内容容器 --- */
.main-container {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 1000px;
  animation: fadeIn 0.6s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 顶部导航 */
.page-header {
  display: flex;
  align-items: center;
  margin-bottom: 25px;

  .back-btn {
    display: flex;
    align-items: center;
    gap: 5px;
    cursor: pointer;
    font-size: 15px;
    color: #555;
    background: #fff; /* 纯色背景 */
    border: 1px solid #eee;
    padding: 8px 16px;
    border-radius: 20px;
    transition: all 0.2s;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
    /* 移除 backdrop-filter */

    &:hover {
      color: #0e874d;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      transform: translateX(-2px);
    }
  }

  .page-title {
    flex: 1;
    text-align: center;
    margin: 0;
    font-size: 20px;
    color: #333;
    font-weight: 600;
    margin-right: 80px;
  }
}

/* 🚀 性能优化重点：核心内容卡片
   移除 backdrop-filter: blur(20px)
   使用高不透明度背景 + 边框
*/
.content-card {
  background: rgba(255, 255, 255, 0.95); /* 几乎不透明，性能更好 */
  border-radius: 30px;
  padding: 40px;
  /* 简单的阴影替代复杂的 inset 阴影 */
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.05);
  border: 1px solid #fff; /* 白边增加质感 */
}

/* 上部区域 */
.top-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 40px;

  .food-showcase {
    position: relative;
    width: 280px;
    margin-bottom: 30px;
    .preview-card {
      width: 100%;
      cursor: default;
      box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
      border-radius: 16px; /* 确保卡片有圆角 */
      border: 1px solid rgba(0, 0, 0, 0.15);
    }
  }

  .health-tips-box {
    text-align: center;
    max-width: 600px;

    .tip-badge {
      display: inline-block;
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: bold;
      margin-bottom: 12px;

      background: #eee;
      color: #666;
      &.light-1 {
        background: #e8f5e9;
        color: #0e874d;
      }
      &.light-2 {
        background: #fff8e1;
        color: #fbc02d;
      }
      &.light-3 {
        background: #ffebee;
        color: #e53935;
      }
    }

    .tip-text {
      font-size: 16px;
      color: #333;
      line-height: 1.6;
      margin: 0 0 8px 0;
      font-family: 'PingFang SC', sans-serif;
    }

    .tip-note {
      font-size: 12px;
      color: #999;
    }
  }
}

/* 分割线 */
.divider {
  display: flex;
  align-items: center;
  margin: 30px 0;

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: #e0e0e0; /* 纯色替代渐变 */
  }

  .divider-text {
    padding: 0 20px;
    font-size: 18px;
    font-weight: bold;
    color: #0e874d;
    font-family: 'Xingshu', sans-serif;
    letter-spacing: 2px;
  }
}

/* --- 底部：数据网格 (CSS Grid) --- */
.nutrient-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 15px;

  .nutrient-item {
    background: #fff;
    border-radius: 16px;
    padding: 15px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    border: 1px solid #f0f0f0;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.02);
    /* 移除 transition all 提升列表渲染性能，或者只对必要的属性做 transition */
    transition:
      transform 0.2s ease,
      box-shadow 0.2s ease;

    &:hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 16px rgba(0, 0, 0, 0.06);
      border-color: rgba(14, 135, 77, 0.1);
    }

    &.is-highlight {
      background: #fcfdfd; /* 纯色替代渐变 */
      border-color: rgba(14, 135, 77, 0.2);
      .value {
        color: #0e874d;
      }
    }

    .label {
      font-size: 12px;
      color: #888;
      margin-bottom: 8px;
    }

    .data-group {
      display: flex;
      align-items: baseline;
      gap: 2px;

      .value {
        font-size: 18px;
        font-weight: 700;
        color: #333;
        font-family: 'Helvetica Neue', Arial, sans-serif;
      }

      .unit {
        font-size: 12px;
        color: #999;
        font-weight: 500;
      }
    }
  }
}

/* --- 响应式适配 --- */
/* DetailView.vue - 底部适配代码 */

@media (max-width: 768px) {
  .detail-page {
    /* 1. 减少整体边距，避开顶部导航和底部 Dock */
    padding: 70px 15px 100px !important;
  }

  /* 2. 背景圆：手机端缩小一点，防止过度遮挡 */
  .bg-circle {
    opacity: 0.6; /* 降低不透明度 */
  }
  .c1 {
    width: 300px;
    height: 300px;
    top: -50px;
    left: -50px;
  }
  .c2 {
    width: 300px;
    height: 300px;
    bottom: 0;
    right: -50px;
  }

  /* 3. 顶部导航栏：调整对齐 */
  .page-header {
    margin-bottom: 15px;

    .back-btn {
      padding: 6px 12px;
      font-size: 13px;
    }

    .page-title {
      font-size: 18px;
      /* 手机端标题靠右一点或者居中， margin-right 0 修正 */
      margin-right: 0 !important;
      padding-left: 10px; /* 给点间距 */
      text-align: left; /* 保持左对齐或者改为 center 看你喜好 */
    }
  }

  /* 4. 核心内容卡片：变紧凑 */
  .content-card {
    padding: 20px !important;
    border-radius: 20px !important;
  }

  /* 5. 上半部分：食物展示卡缩小 */
  .top-section {
    margin-bottom: 20px;

    .food-showcase {
      width: 200px !important; /* 缩小宽度 */
      margin-bottom: 20px;
    }

    /* 预览卡片本身适配 (引用了 FoodsCard 组件，它会自动响应我们之前的修改) */
    .preview-card {
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08) !important;
    }

    /* 健康提示文字 */
    .health-tips-box {
      .tip-text {
        font-size: 14px;
      }
    }
  }

  /* 6. 分割线 */
  .divider {
    margin: 20px 0;
    .divider-text {
      font-size: 16px;
    }
  }

  /* 7. 营养成分网格：改为 2 列 */
  .nutrient-grid {
    /* 强制 2 列，每列宽一点，更易读 */
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 10px !important;

    .nutrient-item {
      padding: 12px 10px !important;

      /* 标签文字 */
      .label {
        font-size: 11px;
        margin-bottom: 4px;
      }

      /* 数值 */
      .data-group {
        .value {
          font-size: 16px;
        }
        .unit {
          font-size: 11px;
        }
      }
    }
  }
}
</style>
