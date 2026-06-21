<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const email = ref('superadmin@example.com')
const password = ref('')
const error = ref('')
const loading = ref(false)

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

async function handleSubmit() {
  error.value = ''
  loading.value = true
  try {
    await auth.login({ email: email.value, password: password.value })
    // If the router bounced an unauthenticated visit to /login, it attaches
    // where the user was actually trying to go — send them back there
    // instead of always landing on the default dashboard/profile. The route
    // guards still apply on this navigation, so an admin-only redirect target
    // for a non-admin still correctly lands on /unauthorized.
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : null
    router.push(redirect || (auth.isAdmin ? '/dashboard' : '/profile'))
  } catch (err) {
    error.value = err.response?.data?.message || 'Unable to log in.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <form class="login-card" @submit.prevent="handleSubmit">
      <h1>Sign in</h1>
      <p class="subtitle">Use your account to access the dashboard.</p>

      <label for="email">Email</label>
      <input id="email" v-model="email" type="email" required autocomplete="email" />

      <label for="password">Password</label>
      <input id="password" v-model="password" type="password" required autocomplete="current-password" />

      <p v-if="error" class="error">{{ error }}</p>

      <button type="submit" :disabled="loading">
        {{ loading ? 'Signing in…' : 'Sign in' }}
      </button>

      <p class="hint">
        Seeded super admin: <code>superadmin@example.com</code> / <code>Password123!</code>
      </p>
    </form>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f3f4f6;
}

.login-card {
  width: 360px;
  background: #fff;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
}

h1 {
  margin: 0 0 0.25rem;
  font-size: 1.5rem;
}

.subtitle {
  margin: 0 0 1.5rem;
  color: #6b7280;
  font-size: 0.875rem;
}

label {
  font-size: 0.8rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
  color: #374151;
}

input {
  padding: 0.6rem 0.75rem;
  margin-bottom: 1rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.95rem;
}

input:focus {
  outline: none;
  border-color: #4f46e5;
}

button {
  margin-top: 0.5rem;
  padding: 0.65rem;
  background: #4f46e5;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  color: #dc2626;
  font-size: 0.85rem;
  margin: -0.5rem 0 0.75rem;
}

.hint {
  margin-top: 1.25rem;
  font-size: 0.75rem;
  color: #9ca3af;
  text-align: center;
}
</style>
