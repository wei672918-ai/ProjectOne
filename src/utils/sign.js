// 导入 js-md5 库（需提前安装：npm install js-md5）
import md5 from 'js-md5'

/**
 * 生成薄荷 API 签名 sign
 * @param {Object} params - 请求参数对象（不包含 sign）
 * @param {string} appKey - app_key
 * @returns {string} 32位小写 MD5 签名
 */
function generateSign(params, appKey) {
  // 1️⃣ 按参数名正序排序
  const sortedKeys = Object.keys(params).sort()

  // 2️⃣ 拼接键名+键值
  let concatenatedString = ''
  sortedKeys.forEach((key) => {
    concatenatedString += key + params[key]
  })

  // 3️⃣ 前后拼接 appKey，再做 MD5
  const rawString = appKey + concatenatedString + appKey
  const sign = md5(rawString)
  return sign
}

// 🧩 示例：生成 sign 并导出为常量
const params = {
  app_id: '1ae1d12856',
  timestamp: Math.trunc(Date.now() / 1000),
  page: 1,
}

const appKey = '3dc420537569e9cad2b66bcbeb143c51'
const sign = generateSign(params, appKey)

export const exSign = sign
