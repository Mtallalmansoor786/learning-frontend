<script setup>
</script>

<template>
  <div class="card">
    <h1>403 — Unauthorized</h1>
    <p>Your account does not have permission to view this page.</p>
    <router-link to="/profile" class="link">Go to my profile</router-link>
  </div>
</template>

<style scoped>
.card {
  background: #fff;
  padding: 2rem;
  border-radius: 10px;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}

h1 {
  margin: 0 0 0.5rem;
  font-size: 1.4rem;
}

.link {
  display: inline-block;
  margin-top: 1rem;
  color: #4f46e5;
  font-weight: 600;
  text-decoration: none;
}
</style>
