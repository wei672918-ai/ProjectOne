<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import FoodsCard from './components/FoodsCard.vue'
import { foodsList } from '@/utils/foodsList'
import { router } from '@/router'

const slides = [
  {
    id: 1,
    img: '1',
    desc: '避开高糖、脱脂牛奶、油炸食品，多吃糙米、蓝莓、深海鱼、绿叶菜。富含 Omega-3、锌和膳食纤维的食材，能减轻炎症，帮痘痘肌通过饮食修复皮肤屏障',
  },
  {
    id: 2,
    img: '2',
    desc: '多吃全谷物、绿叶菜、草莓、柚子等低 GI 食材，严格限制奶茶、蛋糕、精制米面等高糖食物。遵循 “少食多餐、粗细搭配” 原则，科学饮食助力平稳血糖，兼顾营养与控糖需求。',
  },
  {
    id: 3,
    img: '3',
    desc: '新鲜蔬菜、低糖水果、优质蛋白、全谷物是三类人群的共同优选。坚持 “少盐少糖少油炸、多蒸煮多膳食纤维”，既能满足痘痘肌抗炎、肥胖人群减脂、糖尿病患者控糖的需求。',
  },
]

const active = ref(0)
const autoplay = ref(true)
const intervalMs = 3000
let timer = null

let startX = 0
let deltaX = 0
let dragging = false

const reducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches
if (reducedMotion) autoplay.value = false

function go(index) {
  const n = slides.length
  active.value = ((index % n) + n) % n
}
function next() {
  go(active.value + 1)
}
function prev() {
  go(active.value - 1)
}

function startAutoplay() {
  if (!autoplay.value) return
  stopAutoplay()
  timer = setInterval(next, intervalMs)
}
function stopAutoplay() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

onMounted(() => {
  if (!reducedMotion && autoplay.value) startAutoplay()
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  stopAutoplay()
  window.removeEventListener('keydown', onKey)
})
watch(autoplay, (v) => {
  if (v) startAutoplay()
  else stopAutoplay()
})

function onKey(e) {
  if (e.key === 'ArrowRight') next()
  else if (e.key === 'ArrowLeft') prev()
}

function onTouchStart(e) {
  stopAutoplay()
  dragging = true
  startX = e.touches ? e.touches[0].clientX : e.clientX
  deltaX = 0
}
function onTouchMove(e) {
  if (!dragging) return
  const x = e.touches ? e.touches[0].clientX : e.clientX
  deltaX = x - startX
}
function onTouchEnd() {
  if (!dragging) return
  dragging = false
  if (Math.abs(deltaX) > 50) {
    deltaX > 0 ? prev() : next()
  }
  deltaX = 0
  if (!reducedMotion && autoplay.value) startAutoplay()
}
const slideStyle = (i) => {
  const n = slides.length
  let offset = i - active.value
  if (offset > n / 2) offset -= n
  if (offset < -n / 2) offset += n
  const abs = Math.abs(offset)

  const xGap = 26
  const angle = 35
  const zBase = 140
  const scaleStep = 0.12

  const tx = offset * xGap
  const ty = abs === 0 ? 0 : Math.min(12, abs * 4)
  const rotateY = -offset * angle
  const tz = abs === 0 ? zBase : Math.max(0, zBase - abs * 60)
  const scale = 1 - Math.min(0.6, abs * scaleStep)
  const zIndex = 1000 - abs
  const dragPx = dragging ? deltaX / 12 : 0

  return {
    transform: `translate3d(calc(${tx}% + ${dragPx}px), ${ty}px, ${tz}px) rotateY(${rotateY}deg) scale(${scale})`,
    zIndex,
    opacity: abs > 3 ? 0 : 1 - Math.min(0.6, abs * 0.15),
    pointerEvents: abs === 0 ? 'auto' : 'none',
  }
}
//用于解析的卡片数据
const modulCard = ref({
  id: 3,
  name: '奶油泡芙',
  cover:
    'https://f.boohee.cn/house/upload_food/2022/1/18/slim_mid_photo_url_big_photo_url_5796475761528be2ec1c880a7c6927e5.jpg',
  glycemicInfoData: { gi: { value: 55 }, gl: { value: 6.99 } },
  calory: 382,
  fat: 34.68,
  saturatedFat: 16.09,
  fattyAcid: 0.33,
  mufa: 10.0,
  pufa: 5.0,
  natrium: 107.78,
  carbohydrate: 12.7,
  dairy: 1,
  oil: 15.0,
})

const foodsCardClick = (e) => {
  router.push({
    path: `/detail`,
    query: {
      id: e.currentTarget.dataset.id,
    },
  })
}
</script>
<template>
  <div class="content-wrapper">
    <div class="leftBox">
      <div class="slideShow" role="region" aria-label="Carousel" aria-roledescription="carousel">
        <button class="nav nav-left" @click="prev" aria-label="Previous slide" title="Previous">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path fill="currentColor" d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
          </svg>
        </button>

        <div
          class="track"
          @mousedown.prevent="onTouchStart"
          @mousemove.prevent="onTouchMove"
          @mouseup.prevent="onTouchEnd"
          @mouseleave.prevent="onTouchEnd"
          @touchstart.passive="onTouchStart"
          @touchmove.passive="onTouchMove"
          @touchend.passive="onTouchEnd"
        >
          <div
            v-for="(s, i) in slides"
            :key="s.id"
            :class="`card card${i + 1}`"
            :style="[slideStyle(i)]"
            :aria-hidden="i !== active"
            @click="i === active ? null : go(i)"
            tabindex="0"
            :aria-roledescription="'slide'"
            :aria-label="`Slide ${i + 1} of ${slides.length}: ${s.desc}`"
          >
            <div class="card-inner">
              <div class="slideDescription">
                {{ s.desc }}
              </div>
            </div>
            <div class="card-highlight" aria-hidden="true"></div>
          </div>
        </div>

        <button class="nav nav-right" @click="next" aria-label="Next slide" title="Next">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path fill="currentColor" d="M8.59 16.59 13.17 12 8.59 7.41 10 6l6 6-6 6z" />
          </svg>
        </button>

        <div class="dots" role="tablist" aria-label="Carousel indicators">
          <button
            v-for="(s, i) in slides"
            :key="s.id"
            class="dot"
            :class="{ active: i === active }"
            @click="go(i)"
            :aria-label="`Go to slide ${i + 1}`"
            :aria-current="i === active ? 'true' : 'false'"
            role="tab"
            :title="`Slide ${i + 1}`"
          />
        </div>
      </div>
    </div>

    <section class="middleBox">
      <div class="intro-bg-decoration"></div>
      <div class="intro-header">
        <h2>膳问</h2>
        <span class="subtitle">您的智能饮食风险评估专家</span>
      </div>

      <div class="intro-content">
        <div class="feature-point">
          <div class="icon-box">🥗</div>
          <div class="text">
            <h3>科学评估</h3>
            <p>基于营养学算法，精准计算食物风险。</p>
          </div>
        </div>

        <div class="feature-point">
          <div class="icon-box">📊</div>
          <div class="text">
            <h3>可视数据</h3>
            <p>红绿灯警示系统，健康一目了然。</p>
          </div>
        </div>

        <div class="feature-point">
          <div class="icon-box">❤️</div>
          <div class="text">
            <h3>人群关怀</h3>
            <p>为糖尿病、痘痘肌及减脂人群定制。</p>
          </div>
        </div>
      </div>
    </section>

    <aside class="rightBox" aria-label="Right column">
      <div class="writerWords">
        <div class="wordsone">
          <p>肥胖是一种病，不是疾病是心病，不在我身上在每一个嘲笑我的心中</p>
        </div>
        <div class="wordstwo">
          <p>痘痘没带来青春的洋溢，仅仅带来了记忆中的自卑</p>
        </div>
        <div class="wordsthree">
          <p>
            糖尿病的产生不仅是身体的脆弱，更是心灵的空虚，我无法完成生活给我的任务，只能依靠甜度麻痹大脑
          </p>
        </div>
      </div>
      <div class="searchWrapper"></div>
    </aside>
  </div>
  <hr />
  <div class="titleFoodsCardAnalysis"><p>卡片解析</p></div>
  <hr />
  <div class="foodsCardAnalysis">
    <div class="card-preview-wrapper">
      <FoodsCard :food="modulCard" class="modulCard" @click="foodsCardClick($event)" />
      <div class="preview-hint">示例卡片预览</div>
    </div>

    <div class="analysis-panel">
      <div class="info-header">
        <h2 class="food-title">{{ modulCard.name }}</h2>
        <p class="food-subtitle">卡片结构解析与数据说明</p>

        <div class="warning-alert">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
            <path
              d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"
            />
          </svg>
          <span
            >危险指数仅供参考：该数据由算法基于营养成分计算得出，暂无临床实践，请结合医嘱判断。</span
          >
        </div>
      </div>

      <div class="divider"></div>

      <div class="legend-section">
        <h3 class="legend-title">风险等级图谱 (波浪颜色含义)</h3>
        <div class="legend-grid">
          <div class="legend-item is-green">
            <div class="dot"></div>
            <div class="content">
              <span class="range">&lt; 5%</span>
              <span class="desc">放心食用</span>
            </div>
          </div>

          <div class="legend-item is-blue">
            <div class="dot"></div>
            <div class="content">
              <span class="range">5% ~ 20%</span>
              <span class="desc">适量食用</span>
            </div>
          </div>

          <div class="legend-item is-yellow">
            <div class="dot"></div>
            <div class="content">
              <span class="range">20% ~ 50%</span>
              <span class="desc">不可多食</span>
            </div>
          </div>

          <div class="legend-item is-red">
            <div class="dot"></div>
            <div class="content">
              <span class="range">&gt; 50%</span>
              <span class="desc">建议忌口</span>
            </div>
          </div>

          <div class="legend-item is-black">
            <div class="dot"></div>
            <div class="content">
              <span class="range">暂无数据</span>
              <span class="desc">无法计算</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <hr />
  <div class="titleFoodsCard"><p>常见食物</p></div>
  <hr />
  <div class="homeFoodsCard">
    <FoodsCard
      v-for="item in foodsList"
      :key="item.name"
      :food="item"
      class="foods-card"
      @click="foodsCardClick($event)"
    />
  </div>
  <div class="pageFoot">
    <div class="beian-content">
      <span>© 2025 王闻昊</span>
      <span class="divider">|</span>
      <i></i>
      <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">
        琼ICP备2025067365号
      </a>
    </div>
  </div>
</template>

<style lang="scss" scoped>
$max-container-width: 1600px;
$gap-clamp: clamp(16px, 2.5vw, 28px);
$slide-width: 400px;
$slide-height: 533px;
$card-radius: 16px;
$container-radius: 25px;

h1,
h2,
h3,
h4,
h5,
p {
  cursor: default;
  margin: 0;
  padding: 0;
}

/* ============================
   布局容器 (Grid)
   ============================ */
.content-wrapper {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: $gap-clamp;

  /* 顶对齐，允许高度差异 */
  align-items: flex-start;

  /* 电脑端：顶部 100px 留出凸字型空间 */
  margin: 100px auto 20px;

  padding: 12px 24px;
  width: 100%;
  max-width: $max-container-width;
  box-sizing: border-box;
  min-width: 0;
  border-radius: $container-radius;
  overflow: visible;
}

/* ============================
   左盒：轮播图 (凸字型左侧 - 低)
   ============================ */
.leftBox {
  width: 100%;
  margin: 0 auto;

  /* 电脑端：下沉 50px */
  margin-top: 50px;

  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(179, 196, 198, 0.1);
  border-radius: 25px;
  position: relative;
  overflow: visible;
  padding-bottom: 0;

  min-height: $slide-height;

  .slideShow {
    display: inline-block;
    width: $slide-width;
    height: $slide-height;
    border-radius: $container-radius;
    position: relative;
    perspective: 1200px;
    user-select: none;
    touch-action: pan-y;
    box-sizing: border-box;
    transform-origin: center top;

    .track {
      width: 100%;
      height: 100%;
      position: relative;
      transform-style: preserve-3d;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .card {
      position: absolute;
      width: 70%;
      height: 78%;
      border-radius: $card-radius;
      color: white;
      display: flex;
      flex-direction: column;
      box-shadow: 0 15px 30px rgba(0, 0, 0, 0.2);
      transition:
        transform 560ms cubic-bezier(0.2, 0.9, 0.2, 1),
        opacity 280ms ease;
      cursor: pointer;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.1);
      backface-visibility: hidden;

      .card-inner {
        width: 100%;
        height: 100%;
        padding: 20px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
      }
    }
    .card1 {
      background-image: url('@/images/1.png');
      background-size: cover;
    }
    .card2 {
      background-image: url('@/images/2.png');
      background-size: cover;
    }
    .card3 {
      background-image: url('@/images/3.png');
      background-size: cover;
    }

    .slideDescription {
      position: absolute;
      bottom: 0;
      width: 100%;
      background-color: rgba(0, 0, 0, 0.6);
      color: white;
      font-size: 14px;
      padding: 10px;
      text-align: center;
      box-sizing: border-box;
    }

    .nav {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      z-index: 100;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.3);
      background: rgba(0, 0, 0, 0.3);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .nav-left {
      left: 10px;
    }
    .nav-right {
      right: 10px;
    }
    .dots {
      position: absolute;
      bottom: 10px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 8px;
      z-index: 10;
    }
    .dot {
      height: 100%;
      aspect-ratio: 1 / 1;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.5);
      transition: all 0.2s;
      &.active {
        background: white;
        transform: scale(1.2);
      }
    }
    .card-highlight {
      display: none;
    }
  }
}

/* ============================
   🔥 中间盒子 (凸字型中间 - 高)
   ============================ */
.middleBox {
  width: 100%;

  /* 🔥 核心：中间高，两边低，形成凸字布局 */
  /* margin-top -100px 抵消 content-wrapper 的 100px，实现“凸”出 */
  height: 600px;
  margin-top: -100px;

  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 30px 20px;
  box-sizing: border-box;

  background: linear-gradient(145deg, rgba(255, 255, 255, 0.9), rgba(240, 250, 240, 0.8));
  border: 1px solid rgba(255, 255, 255, 0.6);
  box-shadow:
    0 10px 30px rgba(14, 135, 77, 0.05),
    inset 0 0 20px rgba(255, 255, 255, 0.5);
  border-radius: 30px;
  position: relative;
  overflow: hidden;
  z-index: 2; /* 层级稍微高一点，突出主体 */

  .intro-bg-decoration {
    position: absolute;
    top: -50px;
    right: -50px;
    width: 200px;
    height: 200px;
    background: radial-gradient(circle, rgba(14, 135, 77, 0.05) 0%, transparent 70%);
    border-radius: 50%;
    z-index: 0;
  }

  .intro-header {
    text-align: center;
    position: relative;
    z-index: 1;
    h2 {
      font-family: 'Xingshu', sans-serif;
      font-size: 38px;
      color: #0e874d;
      margin-bottom: 5px;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }
    .subtitle {
      font-size: 13px;
      color: #666;
      letter-spacing: 3px;
      text-transform: uppercase;
      font-weight: bold;
      opacity: 0.8;
    }
  }

  .intro-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-evenly;
    position: relative;
    z-index: 1;
    margin-top: 15px;

    .feature-point {
      display: flex;
      align-items: center;
      gap: 16px;
      background: rgba(255, 255, 255, 0.6);
      padding: 15px;
      border-radius: 18px;
      transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
      border: 1px solid rgba(255, 255, 255, 0.5);

      &:hover {
        transform: translateX(8px) scale(1.02);
        background: #fff;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.06);
        .icon-box {
          transform: rotate(15deg) scale(1.1);
        }
      }

      .icon-box {
        font-size: 26px;
        background: #fff;
        width: 50px;
        height: 50px;
        border-radius: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px rgba(14, 135, 77, 0.1);
        transition: transform 0.3s ease;
      }

      .text {
        h3 {
          font-size: 16px;
          color: #2c3e50;
          margin-bottom: 4px;
          font-weight: 700;
        }
        p {
          font-size: 12px;
          color: #7f8c8d;
          line-height: 1.4;
          margin: 0;
        }
      }
    }
  }
}

/* ============================
   右盒：文字区域 (凸字型右侧 - 低)
   ============================ */
.rightBox {
  width: 100%;

  /* 电脑端：下沉 50px */
  margin-top: 50px;

  /* 强制高度与左侧轮播图一致 */
  height: $slide-height;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 30px 25px;
  box-sizing: border-box;
  background-color: rgba(237, 231, 187, 0.15);
  border-radius: 30px;
  border: 1px solid rgba(255, 255, 255, 0.4);

  .writerWords {
    width: 100%;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-evenly;
    text-align: center;

    .wordsone,
    .wordstwo,
    .wordsthree {
      margin: 5px 0;
      p {
        font-family: 'ShouJin', sans-serif;
        font-size: clamp(18px, 4vw, 26px);
        line-height: 1.6;
        color: #333;
        text-shadow: 0 1px 1px rgba(255, 255, 255, 0.8);
      }
    }
  }
}

/* 标题栏 */
.titleFoodsCard,
.titleFoodsCardAnalysis {
  width: 90%;
  max-width: 1400px;
  margin: 0px auto;
  height: 44px;
  background-color: rgba(152, 151, 76, 0.1);
  border-radius: 22px;
  display: flex;
  justify-content: center;
  align-items: center;
  p {
    font-family: 'Xingshu', sans-serif;
    font-size: 22px;
    font-weight: bold;
    color: #0e874d;
    width: 120px;
    text-align: center;
  }
}

/* 卡片解析 */
.foodsCardAnalysis {
  display: flex;
  width: 100%;
  max-width: 1400px;
  margin: 0 auto 30px;
  padding: 0 20px;
  box-sizing: border-box;
  gap: 30px;
  .card-preview-wrapper {
    flex: 0 0 320px;
    background: #fff;
    border-radius: 20px;
    padding: 30px;
    border: 1px solid #eee;
    display: flex;
    flex-direction: column;
    align-items: center;
    .modulCard {
      width: 100%;
    }
    .preview-hint {
      margin-top: 15px;
      color: #999;
      font-size: 12px;
    }
  }
  .analysis-panel {
    flex: 1;
    background: #fff;
    border-radius: 20px;
    padding: 30px;
    border: 1px solid #eee;

    .info-header {
      .food-title {
        font-family: 'Xingshu', sans-serif;
        font-size: 32px;
        color: #333;
        margin-bottom: 5px;
      }
      .warning-alert {
        display: flex;
        gap: 8px;
        background: #fff0f0;
        color: #e00;
        padding: 10px;
        border-radius: 8px;
        font-size: 12px;
        margin-top: 10px;
      }
    }

    .legend-section {
      margin-top: 20px;
      .legend-title {
        font-size: 16px;
        font-weight: bold;
        margin-bottom: 15px;
        border-left: 4px solid #0e874d;
        padding-left: 10px;
      }
      .legend-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 12px;
        .legend-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px;
          border: 1px solid #f0f0f0;
          border-radius: 10px;

          .dot {
            width: 14px;
            height: 14px;
            min-width: 14px;
            min-height: 14px;
            flex-shrink: 0;
            border-radius: 50%;
            box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.05);
          }

          .range {
            font-weight: bold;
            font-size: 13px;
            display: block;
          }
          .desc {
            font-size: 11px;
            color: #888;
          }

          &.is-green .dot {
            background: #0e874d;
          }
          &.is-blue .dot {
            background: #2196f3;
          }
          &.is-yellow .dot {
            background: #fbc02d;
          }
          &.is-red .dot {
            background: #e53935;
          }
          &.is-black .dot {
            background: #34495e;
          }
        }
      }
    }
  }
}

/* 常见食物列表 */
.homeFoodsCard {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
  padding: 15px;
  width: 95%;
  margin: 0 auto;
  max-width: $max-container-width;
  background: rgba(54, 86, 60, 0.05);
  border-radius: 20px;
  box-sizing: border-box;
}

.pageFoot {
  width: 100%;
  height: 150px;
  margin-top: 20px;
  background: transparent;
}

/* =========================================
   🔥 响应式适配
   ========================================= */

@media (max-width: 1200px) {
  .homeFoodsCard {
    grid-template-columns: repeat(3, 1fr);
  }

  /* 🔥 移动端核心适配：防止布局错乱 */
  .content-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    /* 手机/平板上取消顶部大间距，改为标准间距 */
    margin-top: 20px;
  }

  .leftBox,
  .middleBox,
  .rightBox {
    width: 100%;
    /* 🔥 关键：重置所有凸字型的 margin，让它们乖乖平铺 */
    margin-top: 0;
    height: auto;
  }

  .middleBox,
  .rightBox {
    min-height: 250px;
  }
}

@media (max-width: 960px) {
  .content-wrapper {
    display: flex;
    flex-direction: column;
    width: 100%;
    padding: 10px;
    gap: 20px;
    overflow-x: hidden;
    align-items: center;
  }
  .leftBox,
  .rightBox {
    width: 100%;
    margin: 0;
  }
  .homeFoodsCard {
    grid-template-columns: repeat(2, 1fr);
  }
  .foodsCardAnalysis {
    flex-direction: column;
    padding: 0 10px;
    .card-preview-wrapper {
      flex: none;
      width: 70%;
      padding: 20px;
      box-sizing: border-box;
      margin: 0 auto;
    }
    .analysis-panel {
      width: 100%;
      box-sizing: border-box;
    }
  }
}

@media (max-width: 600px) {
  .leftBox {
    padding-bottom: 0;
    overflow: hidden;
    border-radius: 20px;
    background: transparent;
    .slideShow {
      transform: scale(0.85);
      margin-bottom: -60px;
    }
  }

  .dots .dot {
    display: none;
  }

  .homeFoodsCard {
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
    padding: 8px;
    padding-bottom: 40px;
  }

  .titleFoodsCard,
  .titleFoodsCardAnalysis {
    width: 95%;
    margin: 0px auto;
  }
  .pageFoot {
    height: 180px;
  }

  .foodsCardAnalysis .analysis-panel {
    padding: 15px;
    .legend-grid {
      grid-template-columns: 1fr;
      gap: 8px;
    }
  }
}
/* HomeView.vue - 底部样式适配 */

/* 🔥 备案区域样式：已更新，使其居中显示 */
.pageFoot {
  width: 100%;
  min-height: 180px; /* 稍微增加高度 */
  background-color: #d4d5d4;
  border-radius: 25px;
  margin-top: 20px;

  /* Flex 布局居中 */
  display: flex;
  align-items: start;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;

  .beian-content {
    font-size: 14px;
    color: rgba(56, 57, 58, 0.8);
    text-align: center;
    line-height: 1.5;
    font-family:
      -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;

    .divider {
      margin: 0 10px;
      opacity: 0.5;
    }
    i {
      display: inline-block;
      width: 16px;
      height: 16px;
      vertical-align: middle;
      background: url(@/images/icon@2x.png) no-repeat;
      background-size: 100%;
      margin-top: -3px;
      margin-right: 5px;
    }
    a {
      color: rgba(18, 18, 18, 0.8);
      text-decoration: none;
      transition: all 0.3s ease;

      &:hover {
        text-decoration: underline;
      }
    }
  }
}

/* 手机端适配：防止文字过大换行 */
@media (max-width: 768px) {
  .pageFoot {
    border-radius: 15px !important;
    margin-bottom: 80px; /* 避开底部的 Dock 栏 */
    min-height: 80px;
  }

  .beian-content {
    font-size: 12px !important;
    display: flex;
    flex-direction: column; /* 手机上分两行显示更整齐 */
    gap: 5px;

    .divider {
      display: none; /* 手机上隐藏分割线 */
    }
  }
}
</style>
