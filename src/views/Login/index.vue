<script setup>
import { ref, reactive, onUnmounted, onMounted } from 'vue'
import { useToggle } from '@vueuse/core'
import { ElMessage } from 'element-plus'
import { useRouter, useRoute } from 'vue-router'
import { House, User, Lock, MagicStick, DataLine, Odometer, Message } from '@element-plus/icons-vue'

import { loginUser, registerUser, sendVerifyCode } from '@/apis/auth'

const router = useRouter()
const route = useRoute()

// 登录/注册切换
const [isLogin, toggleAuth] = useToggle(true)

// 表单数据
const formData = reactive({
  login: {
    username: '',
    password: '',
    remember: false,
  },
  register: {
    username: '',
    password: '',
    confirmPassword: '',
    agree: false,
  },
  forgot: {
    phone: '',
    code: '',
  },
})

// 表单引用
const loginFormRef = ref()
const registerFormRef = ref()
const forgotFormRef = ref()

// 状态管理
const isCounting = ref(false)
const isLoading = ref(false)
const countdown = ref(60)
let timer = null

// 验证规则
const loginRules = {
  username: [{ required: true, message: '请输入用户名或邮箱', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

const registerRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, message: '用户名至少3个字符', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少6个字符', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== formData.register.password) {
          callback(new Error('两次输入密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
  agree: [
    {
      validator: (rule, value, callback) => {
        if (!value) {
          callback(new Error('请同意服务条款和隐私政策'))
        } else {
          callback()
        }
      },
      trigger: 'change',
    },
  ],
}

const forgotRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' },
  ],
  code: [{ required: true, message: '请输入验证码', trigger: 'blur' }],
}

// 处理登录
const handleLogin = () => {
  if (!loginFormRef.value) return

  loginFormRef.value.validate(async (valid) => {
    if (valid) {
      isLoading.value = true
      try {
        const res = await loginUser(formData.login)
        ElMessage.success('登录成功！')
        localStorage.setItem('userToken', res.data.token)
        if (res.data.user) {
          localStorage.setItem('userInfo', JSON.stringify(res.data.user))
        }
        router.push('/')
      } catch (error) {
        const msg = error.response?.data?.message || error.message || '登录失败，请检查网络'
        ElMessage.error(msg)
      } finally {
        isLoading.value = false
      }
    } else {
      ElMessage.error('请完善表单信息')
    }
  })
}

// 处理注册
const handleRegister = () => {
  if (!registerFormRef.value) return

  registerFormRef.value.validate(async (valid) => {
    if (valid) {
      isLoading.value = true
      try {
        const res = await registerUser(formData.register)
        ElMessage.success(res.data.message || '注册成功！')
        toggleAuth(true)
        formData.login.username = formData.register.username
      } catch (error) {
        const msg = error.response?.data?.message || '注册失败'
        ElMessage.error(msg)
      } finally {
        isLoading.value = false
      }
    } else {
      ElMessage.error('请完善表单信息')
    }
  })
}

// 发送验证码
const sendCode = async () => {
  if (isCounting.value) return

  if (!/^1[3-9]\d{9}$/.test(formData.forgot.phone)) {
    ElMessage.error('请输入正确的手机号')
    return
  }

  try {
    await sendVerifyCode(formData.forgot.phone)
    ElMessage.success('验证码已发送 (模拟)')
    startCountdown()
  } catch (error) {
    ElMessage.error('发送失败', error)
  }
}

const startCountdown = () => {
  isCounting.value = true
  countdown.value = 60
  timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      stopCountdown()
    }
  }, 1000)
}

const stopCountdown = () => {
  isCounting.value = false
  countdown.value = 60
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

const showForgotPassword = ref(false)

const switchToLogin = () => {
  formData.register.username = ''
  formData.register.password = ''
  formData.register.confirmPassword = ''
  formData.register.agree = false
  formData.forgot.phone = ''
  formData.forgot.code = ''
  stopCountdown()
  showForgotPassword.value = false
  toggleAuth(true)
}

const switchToRegister = () => {
  formData.login.username = ''
  formData.login.password = ''
  formData.login.remember = false
  formData.forgot.phone = ''
  formData.forgot.code = ''
  stopCountdown()
  showForgotPassword.value = false
  toggleAuth(false)
}

const switchToForgot = () => {
  formData.login.username = ''
  formData.login.password = ''
  formData.login.remember = false
  formData.register.username = ''
  formData.register.password = ''
  formData.register.confirmPassword = ''
  formData.register.agree = false
  showForgotPassword.value = true
}

const handleForgotPassword = () => {
  if (!forgotFormRef.value) return
  forgotFormRef.value.validate((valid) => {
    if (valid) {
      ElMessage.success('密码重置成功！')
      switchToLogin()
    } else {
      ElMessage.error('请完善表单信息')
    }
  })
}

onMounted(() => {
  if (route.query.register !== undefined) {
    toggleAuth(false)
  } else {
    toggleAuth(true)
  }
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})

const goHome = () => {
  router.push('/')
}
</script>

<template>
  <div class="login-container">
    <div class="login-layout">
      <div class="brand-section">
        <div class="brand-content">
          <div class="logo-wrapper">
            <div class="logo-icon">
              <img src="/favicon.ico" alt="膳问 Logo" class="brand-logo-img" />
            </div>
          </div>
          <h1 class="brand-title">膳问</h1>
          <p class="brand-subtitle" style="color: rosybrown">您的智能饮食风险评估专家</p>

          <p class="brand-description">
            专为<strong>痘痘肌</strong>、<strong>糖尿病</strong>及<strong>减脂</strong>人群打造。<br />
          </p>

          <div class="features-section">
            <div class="feature-item">
              <div class="feature-icon acne-style">
                <el-icon><MagicStick /></el-icon>
              </div>
              <div class="feature-text">痘痘肌分析</div>
            </div>
            <div class="feature-item">
              <div class="feature-icon diabetes-style">
                <el-icon><DataLine /></el-icon>
              </div>
              <div class="feature-text">糖友管家</div>
            </div>
            <div class="feature-item">
              <div class="feature-icon diet-style">
                <el-icon><Odometer /></el-icon>
              </div>
              <div class="feature-text">减脂评级</div>
            </div>
          </div>
        </div>
      </div>

      <div class="form-section">
        <div class="goHome">
          <el-button @click="goHome">
            <el-icon><House /></el-icon>
          </el-button>
          <p>返回首页</p>
        </div>

        <div class="form-content">
          <div v-if="isLogin && !showForgotPassword" class="form-wrapper">
            <div class="form-header">
              <h2 class="form-title">欢迎回来</h2>
              <p class="form-subtitle">请登录您的账户</p>
            </div>

            <el-form
              ref="loginFormRef"
              :model="formData.login"
              :rules="loginRules"
              class="login-form"
              size="large"
            >
              <el-form-item prop="username">
                <el-input
                  v-model="formData.login.username"
                  placeholder="用户名或邮箱"
                  :prefix-icon="User"
                  @keyup.enter="handleLogin"
                />
              </el-form-item>

              <el-form-item prop="password">
                <el-input
                  v-model="formData.login.password"
                  type="password"
                  placeholder="密码"
                  :prefix-icon="Lock"
                  show-password
                  @keyup.enter="handleLogin"
                />
              </el-form-item>

              <div class="form-options">
                <el-form-item prop="remember" class="remember-item">
                  <el-checkbox v-model="formData.login.remember">记住我</el-checkbox>
                </el-form-item>
                <a href="#" class="forgot-link" @click.prevent="switchToForgot">忘记密码？</a>
              </div>

              <el-button type="primary" class="login-btn" :loading="isLoading" @click="handleLogin">
                登录账户
              </el-button>

              <p class="signup-text">
                还没有账号？
                <a href="#" @click.prevent="switchToRegister" class="signup-link">立即注册</a>
              </p>
            </el-form>
          </div>

          <div v-else-if="!isLogin && !showForgotPassword" class="form-wrapper">
            <div class="form-header">
              <h2 class="form-title">创建账户</h2>
              <p class="form-subtitle">加入健康饮食社区</p>
            </div>

            <el-form
              ref="registerFormRef"
              :model="formData.register"
              :rules="registerRules"
              class="register-form"
              size="large"
            >
              <el-form-item prop="username">
                <el-input
                  v-model="formData.register.username"
                  placeholder="用户名"
                  :prefix-icon="User"
                />
              </el-form-item>

              <el-form-item prop="password">
                <el-input
                  v-model="formData.register.password"
                  type="password"
                  placeholder="密码"
                  :prefix-icon="Lock"
                  show-password
                />
              </el-form-item>

              <el-form-item prop="confirmPassword">
                <el-input
                  v-model="formData.register.confirmPassword"
                  type="password"
                  placeholder="确认密码"
                  :prefix-icon="Lock"
                  show-password
                  @keyup.enter="handleRegister"
                />
              </el-form-item>

              <el-form-item prop="agree" class="agree-item">
                <el-checkbox v-model="formData.register.agree">
                  我同意<a href="#" class="terms-link">服务条款</a>和<a href="#" class="terms-link"
                    >隐私政策</a
                  >
                </el-checkbox>
              </el-form-item>

              <el-button
                type="primary"
                class="register-btn"
                :loading="isLoading"
                @click="handleRegister"
              >
                注册账户
              </el-button>

              <p class="signin-text">
                已有账号？
                <a href="#" @click.prevent="switchToLogin" class="signin-link">立即登录</a>
              </p>
            </el-form>
          </div>

          <div v-else class="form-wrapper">
            <div class="form-header">
              <h2 class="form-title">重置密码</h2>
              <p class="form-subtitle">请输入手机号和验证码</p>
            </div>

            <el-form
              ref="forgotFormRef"
              :model="formData.forgot"
              :rules="forgotRules"
              class="forgot-form"
              size="large"
            >
              <el-form-item prop="phone">
                <el-input
                  v-model="formData.forgot.phone"
                  placeholder="手机号"
                  :prefix-icon="Message"
                />
              </el-form-item>

              <el-form-item prop="code">
                <div class="code-input-wrapper">
                  <el-input
                    v-model="formData.forgot.code"
                    placeholder="验证码"
                    :prefix-icon="Lock"
                  />
                  <el-button class="code-button" :disabled="isCounting" @click="sendCode">
                    {{ isCounting ? `${countdown}s后重新发送` : '发送验证码' }}
                  </el-button>
                </div>
              </el-form-item>

              <el-button type="primary" class="reset-btn" @click="handleForgotPassword">
                重置密码
              </el-button>

              <p class="back-to-login">
                <a href="#" @click.prevent="switchToLogin" class="back-link">返回登录</a>
              </p>
            </el-form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
p,
h2 {
  cursor: default;
}

/* 背景系统 */
.login-container {
  background: url('/src/images/background.png') no-repeat center center fixed;
  background-size: cover;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  overflow-y: auto;
}

/* 左右布局 */
.login-layout {
  display: flex;
  width: 100%;
  max-width: 900px;
  height: 700px;
  border-radius: 24px;
  box-shadow:
    0 20px 40px rgba(0, 0, 0, 0.12),
    0 8px 20px rgba(0, 0, 0, 0.08),
    0 0 0 1px rgba(255, 255, 255, 0.2);
  overflow: hidden;
  position: relative;
  z-index: 10;
}

/* 左侧品牌区域 */
.brand-section {
  flex: 0 0 33.333%;
  background: linear-gradient(
    135deg,
    rgba(76, 175, 80, 0.15) 0%,
    rgba(139, 195, 74, 0.2) 50%,
    rgba(76, 175, 80, 0.1) 100%
  );
  padding: 40px 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.brand-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background:
    radial-gradient(circle at 20% 80%, rgba(76, 175, 80, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(139, 195, 74, 0.1) 0%, transparent 50%);
  z-index: 0;
}

.brand-content {
  text-align: center;
  max-width: 100%;
  position: relative;
  z-index: 1;
}

.logo-wrapper {
  margin-bottom: 25px;
  position: relative;
  cursor: pointer;
}

.logo-icon {
  width: 100px;
  height: 100px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
}

.brand-logo-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.15));
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.brand-logo-img:hover {
  transform: scale(1.1) rotate(5deg);
}

.brand-title {
  cursor: default;
  font-size: 2.6rem;
  font-weight: 800;
  margin-bottom: 12px;
  color: #1a202c;
  background: linear-gradient(135deg, #4caf50, #2e7d32);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  letter-spacing: -0.5px;
  line-height: 1.1;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.brand-subtitle {
  color: #2d3748;
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: 0.5px;
  line-height: 1.4;
  margin: 0 auto 15px;
}

.brand-description {
  color: #556575;
  font-size: 0.95rem;
  line-height: 1.8;
  margin-bottom: 35px;
  font-weight: 500;
}

.brand-description :deep(strong) {
  color: #388e3c;
  font-weight: 800;
  margin: 0 2px;
}

/* 特色功能展示 */
.features-section {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-top: 20px;
  flex-wrap: wrap;
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: rgba(255, 255, 255, 0.6);
  padding: 12px 8px;
  border-radius: 12px;
  width: 85px;
  transition: all 0.3s ease;
  backdrop-filter: blur(4px);
  border: 1px solid rgba(255, 255, 255, 0.4);
}

.feature-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.05);
  background: rgba(255, 255, 255, 0.9);
}

.feature-icon {
  font-size: 1.6rem;
  margin-bottom: 8px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.acne-style {
  color: #e91e63;
  background: rgba(233, 30, 99, 0.1);
}
.diabetes-style {
  color: #2196f3;
  background: rgba(33, 150, 243, 0.1);
}
.diet-style {
  color: #4caf50;
  background: rgba(76, 175, 80, 0.1);
}

.feature-text {
  font-size: 0.8rem;
  font-weight: 700;
  color: #4a5568;
  white-space: nowrap;
}

/* 右侧表单区域 */
.form-section {
  flex: 0 0 66.667%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  position: relative;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
}
.form-section::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  width: 4px;
  height: 100%;
  pointer-events: none;
  background: linear-gradient(
    to bottom,
    rgba(76, 175, 80, 0.25),
    rgba(255, 255, 255, 0.6),
    rgba(76, 175, 80, 0.25)
  );
  filter: blur(3px);
  opacity: 0.8;
}

.form-content {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30px;
}

.form-wrapper {
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  animation: fadeInUp 0.5s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.form-header {
  text-align: center;
  margin-bottom: 24px;
}
.form-title {
  font-size: 2rem;
  font-weight: 800;
  color: #2d3748;
  margin-bottom: 8px;
  letter-spacing: -0.5px;
  line-height: 1.1;
  position: relative;
  display: inline-block;
}
.form-title::after {
  content: '';
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 3px;
  background: linear-gradient(135deg, #4caf50, #388e3c);
  border-radius: 2px;
}
.form-subtitle {
  color: #718096;
  font-size: 1rem;
  font-weight: 500;
  line-height: 1.5;
  margin-top: 8px;
}

/* 返回首页按钮 */
.goHome {
  position: absolute;
  top: 10%;
  left: 15%;
  height: auto;
  width: auto;
  z-index: 100;
  display: flex;
  flex-direction: column;
  align-items: center;

  > button {
    border: 0px;
    background-color: rgba(159, 231, 185, 0.5);
    transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
    font-size: 1.2rem;
    padding: 12px;
    border-radius: 12px;
  }
  > p {
    margin-top: 5px;
    font-size: 0.8rem;
    color: #555;
    transition: all 0.3s;
  }
}
.goHome:hover button {
  background-color: rgba(74, 145, 99, 0.8);
  transform: translateY(-2px);
  color: white;
}
.goHome:hover p {
  color: rgba(74, 145, 99, 1);
}

/* Element Plus 样式覆盖 */
:deep(.el-form) {
  width: 100%;
}
:deep(.el-form-item) {
  margin-bottom: 20px;
}
:deep(.el-input) {
  width: 100%;
}
:deep(.el-input__wrapper) {
  border-radius: 14px;
  padding: 16px 20px;
  box-shadow:
    0 4px 10px rgba(0, 0, 0, 0.06),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
  border: 1.5px solid #e2e8f0;
  background: rgba(255, 255, 255, 0.8);
  font-size: 1.05rem;
  transition: all 0.3s;
}
:deep(.el-input__wrapper:hover) {
  border-color: #cbd5e0;
  background: #fff;
  transform: translateY(-1px);
}
:deep(.el-input__wrapper.is-focus) {
  border-color: #4caf50;
  background: #fff;
  transform: translateY(-1px);
  box-shadow:
    0 0 0 4px rgba(76, 175, 80, 0.15),
    0 6px 14px rgba(0, 0, 0, 0.08);
}
:deep(.el-button) {
  width: 100%;
  border-radius: 14px;
  padding: 16px;
  font-size: 1.15rem;
  font-weight: 700;
  height: auto;
  margin-top: 8px;
}
:deep(.el-button--primary) {
  background: linear-gradient(135deg, #4caf50, #388e3c);
  border: none;
  box-shadow:
    0 6px 16px rgba(76, 175, 80, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}
:deep(.el-button--primary:hover) {
  transform: translateY(-3px);
  box-shadow:
    0 10px 25px rgba(76, 175, 80, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.code-input-wrapper {
  display: flex;
  gap: 10px;
}
.code-input-wrapper :deep(.el-input) {
  flex: 1;
}
.code-button {
  color: #fff !important;
  width: auto !important;
  padding: 16px 12px !important;
  font-size: 0.9rem !important;
  background: linear-gradient(135deg, #ff5252, #f44336) !important;
  border: none !important;
}
:deep(.code-button:disabled) {
  background: #ccc !important;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 16px 0;
}
:deep(.remember-item) {
  margin-bottom: 0 !important;
}

.forgot-link,
.terms-link,
.signup-link,
.signin-link,
.back-link {
  color: #4caf50;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.3s;
}
.forgot-link:hover,
.terms-link:hover,
.signup-link:hover,
.signin-link:hover,
.back-link:hover {
  color: #388e3c;
}

/* 🔥 已移除社交登录相关样式 */

.signup-text,
.signin-text,
.back-to-login {
  text-align: center;
  color: #718096;
  margin-top: 24px;
  font-size: 1.05rem;
}

/* =========================================
   🔥 移动端适配核心代码
   ========================================= */
@media (max-width: 768px) {
  /* 1. 容器允许滚动 */
  .login-container {
    padding: 0;
    align-items: flex-start; /* 顶对齐 */
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }

  /* 2. 布局改为纵向 */
  .login-layout {
    flex-direction: column;
    height: auto;
    max-width: 100%;
    border-radius: 0;
    box-shadow: none;
    margin: 0;
  }

  /* 3. 顶部品牌区缩小 */
  .brand-section {
    flex: none;
    padding: 30px 20px;
    width: 100%;
    min-height: auto;
    box-sizing: border-box;
  }

  .brand-title {
    font-size: 2rem;
  }
  .brand-subtitle {
    font-size: 1rem;
    margin-bottom: 10px;
  }
  .brand-description {
    font-size: 0.85rem;
    margin-bottom: 20px;
    line-height: 1.5;
  }
  .logo-icon {
    width: 70px;
    height: 70px;
  }

  .features-section {
    gap: 10px;
  }
  .feature-item {
    width: 70px;
    padding: 8px 4px;
  }
  .feature-icon {
    width: 30px;
    height: 30px;
    font-size: 1.2rem;
  }
  .feature-text {
    font-size: 0.7rem;
  }

  /* 4. 表单区域 */
  .form-section {
    flex: none;
    width: 100%;
    padding: 20px 15px;
    background: #fff;
    border-radius: 20px 20px 0 0; /* 顶部圆角 */
    box-shadow: 0 -5px 20px rgba(0, 0, 0, 0.05);
    z-index: 20;
    box-sizing: border-box;
  }

  .form-section::before {
    display: none;
  }

  .form-content {
    padding: 10px;
  }
  .form-title {
    font-size: 1.6rem;
  }

  /* 5. 返回首页按钮 - 固定在屏幕左上角 */
  .goHome {
    position: fixed;
    top: 15px;
    left: 15px;
    z-index: 9999;

    > button {
      background-color: rgba(255, 255, 255, 0.8);
      backdrop-filter: blur(5px);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      padding: 8px;
    }
    > p {
      display: none;
    }
  }

  /* 6. 输入框和按钮尺寸调整 */
  :deep(.el-input__wrapper) {
    padding: 12px 15px;
    font-size: 1rem;
  }
  :deep(.el-button) {
    padding: 12px;
    font-size: 1rem;
  }

  /* 验证码布局 */
  .code-input-wrapper {
    flex-direction: row;
  }
  .code-button {
    padding: 12px 10px !important;
    font-size: 0.8rem !important;
    white-space: nowrap;
  }
}

@media (max-width: 480px) {
  .login-container {
    padding: 0;
  }
  .brand-section {
    padding: 25px 15px;
  }

  .form-options {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 10px;
  }
}
</style>
