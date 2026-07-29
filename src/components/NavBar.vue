<template>
  <aside class="sidebar">
    <div class="brand">
      <div class="brand-capsule"></div>
      <div class="brand-text">
        Farmacia
        <small>PROGRA COMERCIAL 2026</small>
      </div>
    </div>

    <RouterLink to="/" class="nav-link" :class="{ active: route.path === '/' }">
      <span class="nav-dot"></span> Inicio
    </RouterLink>

    <div class="nav-group" v-for="group in navGroups" :key="group.name">
      <div class="nav-group-title">{{ group.name }}</div>
      <RouterLink
        v-for="key in group.items"
        :key="key"
        :to="`/${key}`"
        class="nav-link"
        :class="{ active: route.path === `/${key}` }"
      >
        <span class="nav-dot"></span> {{ entities[key].label }}
      </RouterLink>
    </div>

    <div class="user-box" v-if="state.usuario">
      <div class="user-info">
        <div class="user-name">{{ state.usuario.nombre_usuario }}</div>
        <span class="badge badge-on">{{ state.usuario.rol }}</span>
      </div>
      <button class="btn btn-sm" style="width: 100%; justify-content: center; margin-top: 10px;" @click="onLogout">
        Cerrar sesion
      </button>
    </div>
  </aside>
</template>

<script setup>
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { entities, navGroups } from '../config/entities';
import { useAuthStore } from '../store/auth';

const route = useRoute();
const router = useRouter();
const { state, logout } = useAuthStore();

function onLogout() {
  logout();
  router.push('/login');
}
</script>

<style scoped>
.user-box {
  margin-top: auto;
  padding: 14px 10px 4px 10px;
  border-top: 1px solid var(--border);
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.user-name {
  font-size: 13.5px;
  font-weight: 600;
}
</style>
