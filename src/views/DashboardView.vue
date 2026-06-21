<script setup>
import { computed, onMounted, ref } from 'vue'
import { Bar, Doughnut, Line } from 'vue-chartjs'
import http from '../api/http'

const stats = ref(null)
const loading = ref(true)
const error = ref('')

const roleLabels = { super_admin: 'Super Admin', admin: 'Admin', user: 'User' }
const roleLabel = (role) => roleLabels[role] || role

async function loadStats() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await http.get('/users/stats')
    stats.value = data
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to load dashboard stats.'
  } finally {
    loading.value = false
  }
}

const roleChartData = computed(() => ({
  labels: (stats.value?.by_role || []).map((r) => roleLabel(r.role)),
  datasets: [
    {
      label: 'Users',
      backgroundColor: ['#6d28d9', '#1d4ed8', '#9ca3af', '#059669', '#d97706'],
      data: (stats.value?.by_role || []).map((r) => r.count),
    },
  ],
}))

const registrationsChartData = computed(() => ({
  labels: (stats.value?.registrations_per_day || []).map((r) =>
    new Date(r.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  ),
  datasets: [
    {
      label: 'New users',
      borderColor: '#4f46e5',
      backgroundColor: 'rgba(79, 70, 229, 0.15)',
      tension: 0.35,
      fill: true,
      data: (stats.value?.registrations_per_day || []).map((r) => r.count),
    },
  ],
}))

const statusChartData = computed(() => ({
  labels: ['Active', 'Blocked'],
  datasets: [
    {
      backgroundColor: ['#059669', '#dc2626'],
      data: [stats.value?.active || 0, stats.value?.blocked || 0],
    },
  ],
}))

const chartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }

onMounted(loadStats)
</script>

<template>
  <div class="dashboard">
    <p v-if="error" class="error">{{ error }}</p>
    <p v-else-if="loading" class="loading">Loading dashboard…</p>

    <template v-else-if="stats">
      <section class="stats">
        <div class="stat-card">
          <span class="stat-value">{{ stats.total }}</span>
          <span class="stat-label">Total Users</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">{{ stats.active }}</span>
          <span class="stat-label">Active</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">{{ stats.blocked }}</span>
          <span class="stat-label">Blocked</span>
        </div>
        <div class="stat-card" v-for="r in stats.by_role" :key="r.role">
          <span class="stat-value">{{ r.count }}</span>
          <span class="stat-label">{{ roleLabel(r.role) }}</span>
        </div>
      </section>

      <section class="charts">
        <div class="chart-card">
          <h2>Users by role</h2>
          <div class="chart-box">
            <Bar :data="roleChartData" :options="chartOptions" />
          </div>
        </div>

        <div class="chart-card">
          <h2>Active vs blocked</h2>
          <div class="chart-box">
            <Doughnut :data="statusChartData" :options="chartOptions" />
          </div>
        </div>

        <div class="chart-card wide">
          <h2>Registrations (last 14 days)</h2>
          <div class="chart-box">
            <Line :data="registrationsChartData" :options="chartOptions" />
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  background: #fff;
  border-radius: 10px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}

.stat-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: #111827;
}

.stat-label {
  color: #6b7280;
  font-size: 0.8rem;
  margin-top: 0.25rem;
}

.charts {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.25rem;
}

.chart-card {
  background: #fff;
  border-radius: 10px;
  padding: 1.25rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}

.chart-card.wide {
  grid-column: 1 / -1;
}

.chart-card h2 {
  margin: 0 0 1rem;
  font-size: 1rem;
  color: #111827;
}

.chart-box {
  height: 260px;
  position: relative;
}

.error {
  color: #dc2626;
}

.loading {
  color: #9ca3af;
}
</style>
