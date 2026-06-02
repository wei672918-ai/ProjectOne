// src/utils/calculateRisk.js

/**
 * 辅助工具：更严格的数据有效性检查
 * 排除 undefined, null, 和 空字符串 ""
 * 注意：数字 0 是有效的，不能排除
 */
const isValid = (v) => v !== undefined && v !== null && v !== ''

/**
 * 辅助工具：根据食物名称推断是否为乳制品
 */
function detectDairy(name = '') {
  if (!name) return 0
  const n = name.toLowerCase()

  // 1. 排除名单 (植物奶不是乳制品，致痘风险机制不同)
  const excludeKeywords = ['豆奶', '豆浆', '椰奶', '燕麦奶', '杏仁奶', '植物奶']
  if (excludeKeywords.some((k) => n.includes(k))) return 0

  // 2. 命中名单
  const dairyKeywords = [
    '奶',
    '乳',
    'cheese',
    '芝士',
    '起司',
    'cream',
    '奶油',
    '炼乳',
    '酸奶',
    '优格',
    'latte',
    '拿铁',
    '卡布奇诺',
    '雪糕',
    '冰淇淋',
  ]
  return dairyKeywords.some((k) => n.includes(k)) ? 1 : 0
}

/**
 * 🔥 核心升级：智能 GI 估算引擎 (Smart Inference Engine)
 * 当 API 缺失 GI 数据时，根据名称关键字和营养占比推断一个最合理的 GI 值
 * 而不是简单粗暴地设为 50
 */
function estimateSmartGI(data) {
  let estimatedGI = 55 // 默认起步值 (中等 GI)

  const name = (data.name || '').toLowerCase()
  const carb = Number(data.carbohydrate || 0)
  const sugar = Number(data.sugar || 0)
  const fiber = Number(data.fiberDietary || 0)

  // --- 1. 基于名称的语义分析 ---
  if (name) {
    // 🔴 高 GI 组 (主食、糖果、烘焙) -> 默认 85
    const highKeywords = [
      '糖',
      '蜜',
      '米',
      '饭',
      '面',
      '粉',
      '饼',
      '糕',
      '包',
      '馒头',
      'bread',
      'rice',
      'noodle',
      'cake',
      'sugar',
      'candy',
      'choc',
    ]
    if (highKeywords.some((k) => name.includes(k))) {
      estimatedGI = 85
    }
    // 🟢 低 GI 组 (蔬菜、肉蛋、菌菇) -> 默认 25
    else if (
      ['菜', '叶', '菌', '菇', '肉', '蛋', '鱼', '豆', 'veg', 'meat', 'egg', 'fish'].some((k) =>
        name.includes(k),
      )
    ) {
      estimatedGI = 25
    }
    // 🟡 中 GI 组 (大部分水果) -> 默认 55
    else if (
      ['果', '瓜', '莓', 'fruit', 'apple', 'banana', 'berry'].some((k) => name.includes(k))
    ) {
      estimatedGI = 55
    }
  }

  // --- 2. 基于营养成分的修正 (逻辑加成) ---

  // 修正A: "隐形糖"检测
  // 如果糖分占碳水的 80% 以上，说明它是纯糖食物，GI 必须拉高
  if (carb > 0 && sugar / carb > 0.8) {
    estimatedGI = Math.max(estimatedGI, 95)
  }

  // 修正B: "纤维阻断"效应
  // 如果膳食纤维丰富 (纤维占碳水 20% 以上)，GI 会降低
  if (carb > 0 && fiber / carb > 0.2) {
    estimatedGI = Math.max(15, estimatedGI - 20) // 显著降低，但最低给15
  }

  return estimatedGI
}

/**
 * 计算风险主函数
 * @param {Object} inputData - 食物数据对象
 * @param {Boolean} isStrict - 是否开启严格模式 (默认 true)
 * true: 数据缺失返回 null (UI显示黑色) -> 权威严谨
 * false: 数据缺失使用智能估算 (UI显示分数) -> 智能参考
 */
export function calculateAllRisks(inputData, isStrict = true) {
  // 归一化函数：将数值限制在 [0, 1]
  const N = (v = 0, max = 1) => Math.min(1, Math.max(0, Number(v) / max))

  // 兼容数据结构
  const data = inputData.data ? inputData.data : inputData

  // ========= 0. 数据预处理 =========
  const isDairyDerived = data.dairy !== undefined ? data.dairy : detectDairy(data.name)

  // 检查核心数据是否存在
  const hasGI = isValid(data.glycemicInfoData?.gi?.value)
  const hasGL = isValid(data.glycemicInfoData?.gl?.value)
  const hasCarb = isValid(data.carbohydrate)
  const hasFat = isValid(data.fat)
  const hasCal = isValid(data.calory)

  // ========= 1. 指标计算与估算 =========

  // --- 1.1 确定 GI (升糖指数) ---
  let finalGI = 0
  if (hasGI) {
    // 场景A: 有真实数据 -> 用真实的
    finalGI = Number(data.glycemicInfoData.gi.value)
  } else if (!isStrict) {
    // 场景B: 没数据且宽松模式 -> 启动智能推断引擎
    finalGI = estimateSmartGI(data)
  }
  // 场景C: 没数据且严格模式 -> finalGI 保持 0 (稍后会在熔断逻辑中处理)

  const giScore = N(finalGI, 100)

  // --- 1.2 确定 GL (升糖负荷) ---
  let glRaw = 0
  if (hasGL) {
    glRaw = Number(data.glycemicInfoData.gl.value)
  } else if (hasCarb) {
    // 只要有碳水，就利用上面的 finalGI (无论是真的还是估算的) 算一下 GL
    // 公式: GL = GI * 碳水 / 100
    glRaw = (finalGI * Number(data.carbohydrate)) / 100
  }
  const glScore = N(glRaw, 40)

  // --- 1.3 其他营养素归一化 (基于单餐高风险阈值) ---
  const caloriesScore = N(data.calory, 800)
  const fatScore = N(data.fat, 60)

  const transFat = isValid(data.fattyAcid) ? data.fattyAcid : 0
  const saturatedFat = isValid(data.saturatedFat) ? data.saturatedFat : 0
  // 惩罚机制: 反式脂肪 x5, 饱和脂肪 x1
  const dangerousFat = Number(transFat) * 5 + Number(saturatedFat)
  const dangerousFatScore = N(dangerousFat, 25)

  const sodiumScore = N(data.natrium, 800)
  const dairyScore = N(isDairyDerived, 1)

  // 油脂估算: 如果没写油，按脂肪的 40% 估算
  const estimatedOil = isValid(data.oil) ? data.oil : Number(data.fat || 0) * 0.4
  const oilScore = N(estimatedOil, 30)

  const carbScore = N(data.carbohydrate, 100)

  // ========= 2. 权重矩阵 (Weight Matrix) =========
  const weights = {
    loseWeight: {
      calories: 0.4,
      fat: 0.2,
      carb: 0.2,
      dangerousFat: 0.1,
      oil: 0.05,
      gi: 0.05,
    },
    acne: {
      dangerousFat: 0.35,
      dairy: 0.25,
      gi: 0.2,
      sodium: 0.15,
      calories: 0.05,
    },
    diabetes: {
      gl: 0.5,
      gi: 0.2,
      carb: 0.15,
      dangerousFat: 0.1,
      sodium: 0.05,
    },
  }

  // ========= 3. 最终计算与熔断 (Compute & Guard) =========

  const compute = (w, type) => {
    // --- 严格模式 (Strict Mode): 权威性检查 ---
    if (isStrict) {
      // 1. 糖尿病风险: 必须有血糖相关数据
      if (type === 'diabetes') {
        if (!hasGL && (!hasGI || !hasCarb)) return null
      }
      // 2. 减脂风险: 必须有热量
      if (type === 'loseWeight') {
        if (!hasCal) return null
      }
      // 3. 痤疮风险:
      if (type === 'acne') {
        // 如果没有任何核心数据
        if (!hasFat && !hasGI && !hasGL) return null

        // 关键修正: 防止“高糖低脂”食物被误判为安全
        // 如果碳水 > 1g 且缺失升糖数据，严格模式下必须显示未知
        const carbVal = Number(data.carbohydrate || 0)
        if (carbVal > 1 && !hasGI && !hasGL) return null
      }
    }
    // --- 宽松模式 (Loose Mode): 最低限度检查 ---
    else {
      // 即使是估算，没有热量也没法算减脂
      if (type === 'loseWeight' && !hasCal) return null
    }

    // --- 加权求和 ---
    let score = 0
    score += (w.gi || 0) * giScore
    score += (w.gl || 0) * glScore
    score += (w.carb || 0) * carbScore
    score += (w.calories || 0) * caloriesScore
    score += (w.fat || 0) * fatScore
    score += (w.dangerousFat || 0) * dangerousFatScore
    score += (w.sodium || 0) * sodiumScore
    score += (w.dairy || 0) * dairyScore
    score += (w.oil || 0) * oilScore

    // 输出结果 (0-100)
    return Math.round(Math.min(100, Math.max(0, score * 100)))
  }

  return {
    diabetes: compute(weights.diabetes, 'diabetes'),
    acne: compute(weights.acne, 'acne'),
    fat_loss: compute(weights.loseWeight, 'loseWeight'),
  }
}
