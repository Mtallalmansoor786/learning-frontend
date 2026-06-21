<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import http from '../api/http'

const route = useRoute()
const router = useRouter()

const isEdit = computed(() => !!route.params.id)

const roles = ref([])
const form = ref({ name: '', email: '', password: '', roles: [] })
const loading = ref(isEdit.value)
const saving = ref(false)
const error = ref('')

const roleLabels = { super_admin: 'Super Admin', admin: 'Admin', user: 'User' }
const roleLabel = (name) => roleLabels[name] || name

async function loadRoles() {
  const { data } = await http.get('/roles')
  roles.value = data
}

async function loadUser() {
  if (!isEdit.value) return
  loading.value = true
  try {
    const { data } = await http.get(`/users/${route.params.id}`)
    form.value = { name: data.name, email: data.email, password: '', roles: data.role_names }
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to load user.'
  } finally {
    loading.value = false
  }
}

function toggleRole(name) {
  const idx = form.value.roles.indexOf(name)
  if (idx === -1) form.value.roles.push(name)
  else form.value.roles.splice(idx, 1)
}

async function handleSubmit() {
  error.value = ''
  saving.value = true
  try {
    const payload = { name: form.value.name, email: form.value.email, roles: form.value.roles }
    if (form.value.password) payload.password = form.value.password

    if (isEdit.value) {
      await http.put(`/users/${route.params.id}`, payload)
    } else {
      await http.post('/users', payload)
    }
    router.push('/users')
  } catch (err) {
    error.value = err.response?.data?.message || 'Could not save user.'
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await loadRoles()
  await loadUser()
})
</script>

<template>
  <div class="form-page">
    <form class="form-card" @submit.prevent="handleSubmit">
      <h2>{{ isEdit ? 'Edit User' : 'New User' }}</h2>

      <p v-if="loading" class="loading">Loading…</p>

      <template v-else>
        <label for="name">Name</label>
        <input id="name" v-model="form.name" type="text" required />

        <label for="email">Email</label>
        <input id="email" v-model="form.email" type="email" required />

        <label for="password">
          Password
          <span v-if="isEdit" class="hint-inline">(leave blank to keep current)</span>
        </label>
        <input id="password" v-model="form.password" type="password" :required="!isEdit" autocomplete="new-password" />

        <label>Roles</label>
        <div class="roles">
          <label v-for="role in roles" :key="role.id" class="role-checkbox">
            <input
              type="checkbox"
              :value="role.name"
              :checked="form.roles.includes(role.name)"
              @change="toggleRole(role.name)"
            />
            {{ roleLabel(role.name) }}
          </label>
        </div>

        <p v-if="error" class="error">{{ error }}</p>

        <div class="form-actions">
          <router-link to="/users" class="btn-secondary">Cancel</router-link>
          <button type="submit" class="btn-primary" :disabled="saving || form.roles.length === 0">
            {{ saving ? 'Saving…' : 'Save' }}
          </button>
        </div>
      </template>
    </form>
  </div>
</template>

<style scoped>
.form-page {
  display: flex;
  justify-content: center;
}

.form-card {
  background: #fff;
  border-radius: 10px;
  padding: 2rem;
  width: 420px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
}

h2 {
  margin: 0 0 1.25rem;
  font-size: 1.2rem;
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

input[type='text'], input[type='email'], input[type='password'] {
  padding: 0.6rem 0.75rem;
  margin-bottom: 1rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.95rem;
}

.roles {
  display: flex;
  gap: 1.25rem;
  margin-bottom: 1rem;
}

.role-checkbox {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-weight: 500;
  font-size: 0.88rem;
  color: #374151;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.btn-primary {
  padding: 0.55rem 1.1rem;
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

.btn-secondary {
  padding: 0.55rem 1.1rem;
  background: #fff;
  color: #374151;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-weight: 600;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
}

.error {
  color: #dc2626;
  font-size: 0.85rem;
  margin: 0 0 0.75rem;
}

.loading {
  color: #9ca3af;
}
</style>
