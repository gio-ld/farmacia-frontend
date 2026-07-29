<template>
  <div class="app-shell" v-if="route.path === '/login'">
    <RouterView />
  </div>
  <div class="app-shell" v-else>
    <NavBar />
    <div class="main-content">
      <RouterView />
    </div>
  </div>
</template>

<script setup>
import { RouterView, useRoute } from 'vue-router';
import NavBar from './components/NavBar.vue';

const route = useRoute();
</script>
