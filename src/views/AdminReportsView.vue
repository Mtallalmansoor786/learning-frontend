<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import http from '../api/http'

const router = useRouter()

const reports = ref([])
const admins = ref([])
const filterParentId = ref('')
const currentPage = ref(1)
const lastPage = ref(1)
const total = ref(0)
const loading = ref(true)
const error = ref('')
const actionError = ref('')
const busyId = ref(null)

const roleLabels = { super_admin: 'Super Admin', admin: 'Admin', user: 'User' }
const roleLabel = (role) => roleLabels[role] || role

async function loadAdmins() {
  const { data } = await http.get('/users', {
    params: { roles: ['admin', 'super_admin'], per_page: 200 },
  })
  admins.value = data.data
}

async function loadReports(page = 1) {
  loading.value = true
  error.value = ''
  try {
    const { data } = await http.get('/admin-reports', {
      params: { page, per_page: 10, parent_id: filterParentId.value || undefined },
    })
    reports.value = data.data
    currentPage.value = data.current_page
    lastPage.value = data.last_page
    total.value = data.total
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to load reporting relationships.'
  } finally {
    loading.value = false
  }
}

watch(filterParentId, () => loadReports(1))

function goToPage(page) {
  if (page < 1 || page > lastPage.value) return
  loadReports(page)
}

function goToEdit(report) {
  router.push(`/admin-reports/${report.id}/edit`)
}

async function remove(report) {
  actionError.value = ''
  busyId.value = report.id
  try {
    await http.delete(`/admin-reports/${report.id}`)
    reports.value = reports.value.filter((r) => r.id !== report.id)
    total.value -= 1
  } catch (err) {
    actionError.value = err.response?.data?.message || 'Could not remove this relationship.'
  } finally {
    busyId.value = null
  }
}

const parentOptions = computed(() => admins.value)

onMounted(async () => {
  await loadAdmins()
  await loadReports()
})
</script>

<template>
  <div class="reports-page">
    <div class="page-header">
      <select v-model="filterParentId">
        <option value="">All parent admins</option>
        <option v-for="a in parentOptions" :key="a.id" :value="a.id">{{ a.name }}</option>
      </select>
      <router-link to="/admin-reports/new" class="btn-primary">+ New Relationship</router-link>
    </div>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="actionError" class="error">{{ actionError }}</p>

    <div class="table-card">
      <table v-if="!loading">
        <thead>
          <tr>
            <th>#</th>
            <th>Admin</th>
            <th>Reports To</th>
            <th>Since</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="report in reports" :key="report.id">
            <td>{{ report.id }}</td>
            <td>
              {{ report.user.name }}
              <span class="badge" :class="report.user.role_names[0]">{{ roleLabel(report.user.role_names[0]) }}</span>
            </td>
            <td>
              {{ report.parent.name }}
              <span class="badge" :class="report.parent.role_names[0]">{{ roleLabel(report.parent.role_names[0]) }}</span>
            </td>
            <td>{{ new Date(report.created_at).toLocaleDateString() }}</td>
            <td class="actions">
              <button class="link" @click="goToEdit(report)">Edit</button>
              <button class="link remove" :disabled="busyId === report.id" @click="remove(report)">Remove</button>
            </td>
          </tr>
          <tr v-if="reports.length === 0">
            <td colspan="5" class="empty">No reporting relationships found.</td>
          </tr>
        </tbody>
      </table>
      <p v-else class="loading">Loading…</p>

      <div class="pagination" v-if="lastPage > 1">
        <button @click="goToPage(currentPage - 1)" :disabled="currentPage === 1">Prev</button>
        <span>Page {{ currentPage }} of {{ lastPage }} &middot; {{ total }} relationships</span>
        <button @click="goToPage(currentPage + 1)" :disabled="currentPage === lastPage">Next</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
}

.page-header select {
  padding: 0.55rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  width: 240px;
  background: #fff;
}

.btn-primary {
  padding: 0.55rem 1rem;
  background: #4f46e5;
  color: #fff;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
}

.btn-primary:hover {
  background: #4338ca;
}

.table-card {
  background: #fff;
  border-radius: 10px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}

table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  text-align: left;
  padding: 0.6rem 0.5rem;
  border-bottom: 1px solid #f1f1f4;
  font-size: 0.9rem;
}

th {
  color: #6b7280;
  font-weight: 600;
  font-size: 0.78rem;
  text-transform: uppercase;
}

.badge {
  display: inline-block;
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 600;
  margin-left: 0.4rem;
}

.badge.super_admin {
  background: #ede9fe;
  color: #6d28d9;
}

.badge.admin {
  background: #dbeafe;
  color: #1d4ed8;
}

.actions {
  display: flex;
  gap: 0.75rem;
}

.link {
  background: none;
  border: none;
  color: #4f46e5;
  font-weight: 600;
  cursor: pointer;
  font-size: 0.85rem;
  padding: 0;
}

.link.remove {
  color: #dc2626;
}

.link:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.empty, .loading {
  text-align: center;
  color: #9ca3af;
  padding: 1.5rem 0;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-top: 1.25rem;
  font-size: 0.85rem;
  color: #6b7280;
}

.pagination button {
  padding: 0.4rem 0.9rem;
  border: 1px solid #d1d5db;
  background: #fff;
  border-radius: 6px;
  cursor: pointer;
}

.pagination button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.error {
  color: #dc2626;
  margin-bottom: 0.75rem;
}
</style>
