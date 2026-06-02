import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/Login/index.vue'),
    },
    // 主布局页面 - 包含嵌套路由
    {
      path: '/',
      name: 'Layout',
      component: () => import('@/views/Layout/index.vue'),
      // 通常，需要登录才能访问的页面会放在这里
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('@/views/Layout/HomeView.vue'),
        },
        {
          path: '/detail',
          name: 'detail',
          component: () => import('@/views/Layout/DetailView.vue'),
          props: false,
        },
        {
          path: '/searchresult',
          name: 'searchresult',
          component: () => import('@/views/Layout/SearchResultView.vue'),
        },
        //个人中心
        {
          path: '/profile',
          name: 'profile',
          component: () => import('@/views/Layout/ProfileView.vue'),
          meta: { requiresAuth: true },
        },
        //收藏
        {
          path: '/favorites',
          name: 'favorites',
          component: () => import('@/views/Layout/FavoritesView.vue'),
          meta: { requiresAuth: true },
        },
      ],
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (from.path === '/' && to.name === 'detail') {
      // to: 即将进入的目标路由对象
      // from: 当前导航正要离开的路由对象
      // savedPosition: 只有在 popstate 导航 (如点击浏览器前进/后退按钮) 时才可用

      // 1. 如果你想在所有路由切换时，都滚动到顶部
      // return { top: 0 }

      // 2. 如果你想更精细地控制，比如只有从首页跳转到详情页时才滚动到顶部
      return { top: 0 }
    }
    // // 对于其他情况，保持默认行为（比如前进/后退时恢复滚动位置）
    return savedPosition || { top: 0 }
  },
})

export { router }
