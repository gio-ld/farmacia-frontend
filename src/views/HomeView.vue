<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Sistema de Farmacia</h1>
        <p class="page-subtitle">Panel administrativo &mdash; Progra Comercial 2026</p>
      </div>
    </div>

    <div class="stat-grid">
      <RouterLink
        v-for="(entity, key) in entities"
        :key="key"
        :to="`/${key}`"
        class="stat-card"
      >
        <div class="group-label">{{ entity.group }}</div>
        <div class="entity-label">{{ entity.label }}</div>
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router';
import { entities } from '../config/entities';
</script>
