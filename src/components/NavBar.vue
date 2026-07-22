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
  </aside>
</template>

<script setup>
import { RouterLink, useRoute } from 'vue-router';
import { entities, navGroups } from '../config/entities';

const route = useRoute();
</script>
