<script setup>
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import http from '../api/http'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()

const users = ref([])
const search = ref('')
const currentPage = ref(1)
const lastPage = ref(1)
const total = ref(0)
const loading = ref(false)
const error = ref('')
const actionError = ref('')
const busyId = ref(null)

const roleLabels = { super_admin: 'Super Admin', admin: 'Admin', user: 'User' }
const roleLabel = (role) => roleLabels[role] || role

async function loadUsers(page = 1) {
  loading.value = true
  error.value = ''
  try {
    const { data } = await http.get('/users', {
      params: { page, search: search.value || undefined, per_page: 8 },
    })
    users.value = data.data
    currentPage.value = data.current_page
    lastPage.value = data.last_page
    total.value = data.total
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to load users.'
  } finally {
    loading.value = false
  }
}

let searchTimeout
watch(search, () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => loadUsers(1), 300)
})

function goToPage(page) {
  if (page < 1 || page > lastPage.value) return
  loadUsers(page)
}

function goToEdit(user) {
  router.push(`/users/${user.id}/edit`)
}

async function toggleBlock(user) {
  actionError.value = ''
  busyId.value = user.id
  try {
    const action = user.is_blocked ? 'unblock' : 'block'
    const { data } = await http.post(`/users/${user.id}/${action}`)
    const idx = users.value.findIndex((u) => u.id === user.id)
    if (idx !== -1) users.value[idx] = data
  } catch (err) {
    actionError.value = err.response?.data?.message || 'Action failed.'
  } finally {
    busyId.value = null
  }
}

onMounted(() => loadUsers())
</script>

<template>
  <div class="users-page">
    <div class="page-header">
      <input v-model="search" type="search" placeholder="Search by name or email…" />
      <router-link to="/users/new" class="btn-primary">+ New User</router-link>
    </div>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="actionError" class="error">{{ actionError }}</p>

    <div class="table-card">
      <table v-if="!loading">
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Email</th>
            <th>Roles</th>
            <th>Status</th>
            <th>Joined</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.id">
            <td>{{ user.id }}</td>
            <td>{{ user.name }}</td>
            <td>{{ user.email }}</td>
            <td>
              <span v-for="role in user.role_names" :key="role" class="badge" :class="role">
                {{ roleLabel(role) }}
              </span>
            </td>
            <td>
              <span class="status" :class="user.is_blocked ? 'blocked' : 'active'">
                {{ user.is_blocked ? 'Blocked' : 'Active' }}
              </span>
            </td>
            <td>{{ new Date(user.created_at).toLocaleDateString() }}</td>
            <td class="actions">
              <button class="link" @click="goToEdit(user)">Edit</button>
              <button
                class="link"
                :class="user.is_blocked ? 'unblock' : 'block'"
                :disabled="busyId === user.id || user.id === auth.user?.id"
                @click="toggleBlock(user)"
              >
                {{ user.is_blocked ? 'Unblock' : 'Block' }}
              </button>
            </td>
          </tr>
          <tr v-if="users.length === 0">
            <td colspan="7" class="empty">No users found.</td>
          </tr>
        </tbody>
      </table>
      <p v-else class="loading">Loading users…</p>

      <div class="pagination" v-if="lastPage > 1">
        <button @click="goToPage(currentPage - 1)" :disabled="currentPage === 1">Prev</button>
        <span>Page {{ currentPage }} of {{ lastPage }} &middot; {{ total }} users</span>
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

.page-header input {
  padding: 0.55rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  width: 280px;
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
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  margin-right: 0.25rem;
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

.status {
  font-size: 0.78rem;
  font-weight: 600;
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
}

.status.active {
  background: #d1fae5;
  color: #047857;
}

.status.blocked {
  background: #fee2e2;
  color: #b91c1c;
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

.link.block {
  color: #dc2626;
}

.link.unblock {
  color: #059669;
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
