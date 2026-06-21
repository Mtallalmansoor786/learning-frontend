<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const navItems = [
  { name: 'dashboard', label: 'Dashboard', to: '/dashboard', adminOnly: true, icon: '📊' },
  { name: 'users', label: 'Users', to: '/users', adminOnly: true, icon: '👥' },
  { name: 'admin-reports', label: 'Admin Reports', to: '/admin-reports', adminOnly: true, icon: '🧭' },
  { name: 'profile', label: 'Profile', to: '/profile', adminOnly: false, icon: '👤' },
]

const pageTitle = computed(() => route.meta.title || '')

async function handleLogout() {
  await auth.logout()
  router.push('/login')
}

function roleLabel(role) {
  return { super_admin: 'Super Admin', admin: 'Admin', user: 'User' }[role] || role
}
</script>

<template>
  <div class="shell">
    <aside class="sidebar">
      <div class="brand">Learning App</div>
      <nav>
        <router-link
          v-for="item in navItems"
          v-show="!item.adminOnly || auth.isAdmin"
          :key="item.name"
          :to="item.to"
          class="nav-link"
          active-class="active"
        >
          <span class="icon">{{ item.icon }}</span>
          {{ item.label }}
        </router-link>
      </nav>
    </aside>

    <div class="main">
      <header class="topbar">
        <div class="topbar-title">{{ pageTitle }}</div>
        <div class="topbar-user">
          <span class="user-name">{{ auth.user?.name }}</span>
          <span class="role-badges">
            <span v-for="role in auth.user?.role_names" :key="role" class="badge" :class="role">
              {{ roleLabel(role) }}
            </span>
          </span>
          <button class="logout" @click="handleLogout">Logout</button>
        </div>
      </header>

      <main class="content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<style scoped>
.shell {
  display: flex;
  min-height: 100svh;
  background: #f3f4f6;
}

.sidebar {
  width: 220px;
  flex-shrink: 0;
  background: #111827;
  color: #e5e7eb;
  display: flex;
  flex-direction: column;
  padding: 1.25rem 0.75rem;
}

.brand {
  font-weight: 700;
  font-size: 1.05rem;
  padding: 0 0.75rem 1.5rem;
  color: #fff;
}

nav {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.6rem 0.75rem;
  border-radius: 8px;
  color: #d1d5db;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
}

.nav-link:hover {
  background: #1f2937;
  color: #fff;
}

.nav-link.active {
  background: #4f46e5;
  color: #fff;
}

.icon {
  font-size: 1rem;
}

.main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
}

.topbar-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: #111827;
}

.topbar-user {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.user-name {
  font-weight: 600;
  font-size: 0.9rem;
  color: #374151;
}

.role-badges {
  display: flex;
  gap: 0.3rem;
}

.badge {
  display: inline-block;
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 600;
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

.logout {
  padding: 0.45rem 0.9rem;
  background: #fff;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.85rem;
}

.logout:hover {
  background: #f9fafb;
}

.content {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
}
</style>
