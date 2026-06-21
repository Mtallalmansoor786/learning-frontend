<script setup>
import { onMounted, ref } from 'vue'
import http from '../api/http'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()

const form = ref({ name: '', email: '', password: '' })
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const success = ref('')

const roleLabels = { super_admin: 'Super Admin', admin: 'Admin', user: 'User' }
const roleLabel = (role) => roleLabels[role] || role

async function loadProfile() {
  loading.value = true
  try {
    const { data } = await http.get('/profile')
    form.value = { name: data.name, email: data.email, password: '' }
    auth.user = data
    localStorage.setItem('auth_user', JSON.stringify(data))
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to load profile.'
  } finally {
    loading.value = false
  }
}

async function handleSubmit() {
  error.value = ''
  success.value = ''
  saving.value = true
  try {
    const payload = { name: form.value.name, email: form.value.email }
    if (form.value.password) payload.password = form.value.password

    const { data } = await http.put('/profile', payload)
    auth.user = data
    localStorage.setItem('auth_user', JSON.stringify(data))
    form.value.password = ''
    success.value = 'Profile updated.'
  } catch (err) {
    error.value = err.response?.data?.message || 'Could not update profile.'
  } finally {
    saving.value = false
  }
}

onMounted(loadProfile)
</script>

<template>
  <div class="profile-page">
    <div class="form-card">
      <h2>My Profile</h2>

      <p v-if="loading" class="loading">Loading…</p>

      <template v-else>
        <div class="roles">
          <span v-for="role in auth.user?.role_names" :key="role" class="badge" :class="role">
            {{ roleLabel(role) }}
          </span>
        </div>

        <form @submit.prevent="handleSubmit">
          <label for="name">Name</label>
          <input id="name" v-model="form.name" type="text" required />

          <label for="email">Email</label>
          <input id="email" v-model="form.email" type="email" required />

          <label for="password">
            New password
            <span class="hint-inline">(leave blank to keep current)</span>
          </label>
          <input id="password" v-model="form.password" type="password" autocomplete="new-password" />

          <p v-if="error" class="error">{{ error }}</p>
          <p v-if="success" class="success">{{ success }}</p>

          <button type="submit" class="btn-primary" :disabled="saving">
            {{ saving ? 'Saving…' : 'Save changes' }}
          </button>
        </form>
      </template>
    </div>
  </div>
</template>

<style scoped>
.profile-page {
  display: flex;
  justify-content: center;
}

.form-card {
  background: #fff;
  border-radius: 10px;
  padding: 2rem;
  width: 420px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}

h2 {
  margin: 0 0 1rem;
  font-size: 1.2rem;
}

.roles {
  margin-bottom: 1.25rem;
}

.badge {
  display: inline-block;
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  margin-right: 0.3rem;
}

.badge.super_admin {
  background: #ede9fe;
  color: #6d28d9;
}

.badge.admin {
  background: #dbeafe;
  color: #1d4ed8;
}

.badge.user {
  background: #f3f4f6;
  color: #374151;
}

form {
  display: flex;
  flex-direction: column;
}

label {
  font-size: 0.8rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
  color: #374151;
}

.hint-inline {
  font-weight: 400;
  color: #9ca3af;
}

input {
  padding: 0.6rem 0.75rem;
  margin-bottom: 1rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.95rem;
}

.btn-primary {
  margin-top: 0.5rem;
  padding: 0.6rem;
  background: #4f46e5;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  color: #dc2626;
  font-size: 0.85rem;
  margin: -0.5rem 0 0.75rem;
}

.success {
  color: #059669;
  font-size: 0.85rem;
  margin: -0.5rem 0 0.75rem;
}

.loading {
  color: #9ca3af;
}
</style>
