import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import Unocss from 'unocss/vite'
import { presetUno, presetAttributify, presetIcons } from 'unocss'

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  const config = {
    plugins: [
      vue(),
      command === 'serve' && vueDevTools(),
      // 添加 UnoCSS 配置
      Unocss({
        presets: [
          presetUno(),
          presetAttributify(),
          presetIcons({
            scale: 1.2,
            cdn: 'https://esm.sh/',
          }),
        ],
        theme: {
          colors: {
            primary: {
              50: '#f0f9f0',
              100: '#dcf2dc',
              200: '#bce5bc',
              300: '#8bd18b',
              400: '#4CAF50', // 主绿色
              500: '#3d8b40',
              600: '#337035',
              700: '#2d5a2f',
              800: '#274928',
              900: '#213c22',
            },
            accent: {
              50: '#fefce8',
              100: '#fef9c3',
              200: '#fef08a',
              300: '#fde047',
              400: '#facc15',
              500: '#eab308',
              600: '#ca8a04',
              700: '#a16207',
              800: '#854d0e',
              900: '#713f12',
            },
          },
          fontFamily: {
            sans: ['Inter', 'system-ui', 'sans-serif'],
            serif: ['ui-serif', 'Georgia', 'serif'],
          },
        },
        shortcuts: {
          'btn-primary':
            'bg-primary-400 hover:bg-primary-500 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200',
          'glass-effect': 'backdrop-blur-md bg-white/10 border border-white/20',
          'text-gradient':
            'bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent',
        },
      }),
    ].filter(Boolean),
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    // 优化 CSS 配置
    css: {
      preprocessorOptions: {
        scss: {
          charset: false,
          additionalData: `@use"@/styles/variables.scss";`,
        },
      },
    },
    // 添加依赖优化
    optimizeDeps: {
      include: ['@vueuse/core', 'lodash-es'],
    },
  }

  // 🟢 重点修改区域：配置开发服务器代理
  if (command === 'serve') {
    config.server = {
      proxy: {
        // 1. 代理 /api 请求 -> 本地 Node 后端 (localhost:3000)
        '/api': {
          target: 'http://localhost:3000',
          changeOrigin: true,
          // 如果你的 Node 路由写的是 app.get('/users') 而不是 app.get('/api/users')
          // 请取消下面这一行的注释，把 /api 去掉再发给后端
          // rewrite: (path) => path.replace(/^\/api/, '')
        },
        // 2. 代理 /other-api 请求 -> 第三方接口 (mxnzp.com)
        '/other-api': {
          target: 'https://www.mxnzp.com/api', // 这里直接指向 api 层级
          changeOrigin: true,
          // 把 /other-api 替换为空，这样发出去的请求就是 https://www.mxnzp.com/api/food_heat...
          rewrite: (path) => path.replace(/^\/other-api/, ''),
        },
      },
    }
  }

  return config
})
