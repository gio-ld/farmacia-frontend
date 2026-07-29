<template>
  <div class="login-shell">
    <div class="login-card card">
      <div class="brand" style="border-bottom: none; margin-bottom: 4px; padding: 0;">
        <div class="brand-capsule"></div>
        <div class="brand-text">
          Farmacia
          <small>PROGRA COMERCIAL 2026</small>
        </div>
      </div>

      <h1 class="page-title" style="margin-top: 18px;">Iniciar sesion</h1>
      <p class="page-subtitle" style="margin-bottom: 22px;">Ingresa tus credenciales para continuar.</p>

      <form @submit.prevent="onSubmit">
        <div class="modal-body" style="padding: 0; gap: 16px;">
          <div v-if="errorMessage" class="alert">{{ errorMessage }}</div>

          <div class="field">
            <label>Usuario</label>
            <input type="text" v-model="usuario" required autocomplete="username" autofocus />
          </div>

          <div class="field">
            <label>Contrasena</label>
            <input type="password" v-model="password" required autocomplete="current-password" />
          </div>

          <button type="submit" class="btn btn-primary" style="justify-content: center;" :disabled="cargando">
            {{ cargando ? 'Ingresando...' : 'Ingresar' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';

const usuario = ref('');
const password = ref('');
const cargando = ref(false);
const errorMessage = ref('');

const router = useRouter();
const { login } = useAuthStore();

async function onSubmit() {
  cargando.value = true;
  errorMessage.value = '';
  try {
    await login(usuario.value, password.value);
    router.push('/');
  } catch (err) {
    errorMessage.value = err.response?.data?.mensaje || 'No se pudo iniciar sesion. Verifica tus credenciales.';
  } finally {
    cargando.value = false;
  }
}
</script>

<style scoped>
.login-shell {
  min-height: 100vh;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-card {
  width: 100%;
  max-width: 380px;
  padding: 28px 26px;
}
</style>
