<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import http from '../api/http'

const route = useRoute()
const router = useRouter()

const isEdit = computed(() => !!route.params.id)

const admins = ref([])
const form = ref({ user_id: '', parent_id: '' })
const loading = ref(isEdit.value)
const saving = ref(false)
const error = ref('')

const roleLabels = { super_admin: 'Super Admin', admin: 'Admin' }
const roleLabel = (role) => roleLabels[role] || role

const parentOptions = computed(() => admins.value.filter((a) => String(a.id) !== String(form.value.user_id)))
const userOptions = computed(() => admins.value.filter((a) => String(a.id) !== String(form.value.parent_id)))

async function loadAdmins() {
  const { data } = await http.get('/users', {
    params: { roles: ['admin', 'super_admin'], per_page: 200 },
  })
  admins.value = data.data
}

async function loadReport() {
  if (!isEdit.value) return
  try {
    const { data } = await http.get(`/admin-reports/${route.params.id}`)
    form.value = { user_id: data.user_id, parent_id: data.parent_id }
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to load this relationship.'
  } finally {
    loading.value = false
  }
}

async function handleSubmit() {
  error.value = ''
  saving.value = true
  try {
    const payload = { user_id: form.value.user_id, parent_id: form.value.parent_id }
    if (isEdit.value) {
      await http.put(`/admin-reports/${route.params.id}`, payload)
    } else {
      await http.post('/admin-reports', payload)
    }
    router.push('/admin-reports')
  } catch (err) {
    error.value = err.response?.data?.message || 'Could not save this relationship.'
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await loadAdmins()
  await loadReport()
})
</script>

<template>
  <div class="form-page">
    <form class="form-card" @submit.prevent="handleSubmit">
      <h2>{{ isEdit ? 'Edit Reporting Relationship' : 'New Reporting Relationship' }}</h2>

      <p v-if="loading" class="loading">Loading…</p>

      <template v-else>
        <label for="user_id">Admin</label>
        <select id="user_id" v-model="form.user_id" required>
          <option value="" disabled>Select an admin…</option>
          <option v-for="a in userOptions" :key="a.id" :value="a.id">
            {{ a.name }} ({{ roleLabel(a.role_names[0]) }})
          </option>
        </select>

        <label for="parent_id">Reports to (parent admin)</label>
        <select id="parent_id" v-model="form.parent_id" required>
          <option value="" disabled>Select a parent admin…</option>
          <option v-for="a in parentOptions" :key="a.id" :value="a.id">
            {{ a.name }} ({{ roleLabel(a.role_names[0]) }})
          </option>
        </select>

        <p class="hint">
          An admin can have multiple parent admins — add another relationship row for each one.
        </p>

        <p v-if="error" class="error">{{ error }}</p>

        <div class="form-actions">
          <router-link to="/admin-reports" class="btn-secondary">Cancel</router-link>
          <button type="submit" class="btn-primary" :disabled="saving || !form.user_id || !form.parent_id">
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
  width: 440px;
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

select {
  padding: 0.6rem 0.75rem;
  margin-bottom: 1rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.95rem;
  background: #fff;
}

.hint {
  font-size: 0.78rem;
  color: #9ca3af;
  margin: -0.25rem 0 1rem;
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
