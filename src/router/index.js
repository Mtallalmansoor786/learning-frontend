import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import AppLayout from '../layouts/AppLayout.vue'
import LoginView from '../views/LoginView.vue'
import DashboardView from '../views/DashboardView.vue'
import UsersView from '../views/UsersView.vue'
import UserFormView from '../views/UserFormView.vue'
import AdminReportsView from '../views/AdminReportsView.vue'
import AdminReportFormView from '../views/AdminReportFormView.vue'
import ProfileView from '../views/ProfileView.vue'
import UnauthorizedView from '../views/UnauthorizedView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: LoginView, meta: { guest: true } },
    {
      path: '/',
      component: AppLayout,
      meta: { requiresAuth: true },
      children: [
        { path: '', redirect: () => (useAuthStore().isAdmin ? '/dashboard' : '/profile') },
        { path: 'dashboard', name: 'dashboard', component: DashboardView, meta: { requiresAdmin: true, title: 'Dashboard' } },
        { path: 'users', name: 'users', component: UsersView, meta: { requiresAdmin: true, title: 'Users' } },
        { path: 'users/new', name: 'users.new', component: UserFormView, meta: { requiresAdmin: true, title: 'New User' } },
        { path: 'users/:id/edit', name: 'users.edit', component: UserFormView, meta: { requiresAdmin: true, title: 'Edit User' } },
        { path: 'admin-reports', name: 'admin-reports', component: AdminReportsView, meta: { requiresAdmin: true, title: 'Admin Reports' } },
        { path: 'admin-reports/new', name: 'admin-reports.new', component: AdminReportFormView, meta: { requiresAdmin: true, title: 'New Reporting Relationship' } },
        { path: 'admin-reports/:id/edit', name: 'admin-reports.edit', component: AdminReportFormView, meta: { requiresAdmin: true, title: 'Edit Reporting Relationship' } },
        { path: 'profile', name: 'profile', component: ProfileView, meta: { title: 'My Profile' } },
        { path: 'unauthorized', name: 'unauthorized', component: UnauthorizedView, meta: { title: 'Unauthorized' } },
      ],
    },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: to.fullPath !== '/' ? { redirect: to.fullPath } : undefined }
  }

  if (to.meta.guest && auth.isAuthenticated) {
    return auth.isAdmin ? { name: 'dashboard' } : { name: 'profile' }
  }

  if (to.meta.requiresAdmin && !auth.isAdmin) {
    return { name: 'unauthorized' }
  }

  return true
})

export default router
