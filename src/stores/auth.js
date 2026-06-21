import { defineStore } from 'pinia'
import http from '../api/http'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('auth_user') || 'null'),
    token: localStorage.getItem('auth_token') || null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    roles: (state) => state.user?.role_names || [],
    isAdmin: (state) => {
      const roles = state.user?.role_names || []
      return roles.includes('admin') || roles.includes('super_admin')
    },
    isSuperAdmin: (state) => (state.user?.role_names || []).includes('super_admin'),
  },

  actions: {
    setSession(user, token) {
      this.user = user
      this.token = token
      localStorage.setItem('auth_user', JSON.stringify(user))
      localStorage.setItem('auth_token', token)
    },

    clearSession() {
      this.user = null
      this.token = null
      localStorage.removeItem('auth_user')
      localStorage.removeItem('auth_token')
    },

    async login(credentials) {
      const { data } = await http.post('/login', credentials)
      this.setSession(data.user, data.token)
      return data.user
    },

    async register(payload) {
      const { data } = await http.post('/register', payload)
      this.setSession(data.user, data.token)
      return data.user
    },

    async logout() {
      try {
        await http.post('/logout')
      } finally {
        this.clearSession()
      }
    },

    async fetchMe() {
      const { data } = await http.get('/me')
      this.user = data
      localStorage.setItem('auth_user', JSON.stringify(data))
      return data
    },
  },
})
