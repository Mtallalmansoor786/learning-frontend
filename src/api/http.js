import axios from 'axios'

// In Docker, window.__APP_CONFIG__.API_URL is injected at container startup
// (see frontend/docker/docker-entrypoint.sh) so the image doesn't need to be
// rebuilt when the backend's address changes. Locally, config.js is an empty
// placeholder, so we fall back to the Vite build-time env var.
const apiUrl = window.__APP_CONFIG__?.API_URL || import.meta.env.VITE_API_URL

const http = axios.create({
  baseURL: apiUrl,
  headers: {
    Accept: 'application/json',
  },
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default http
