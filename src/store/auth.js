import { reactive, computed } from 'vue';
import api from '../api/axios';

const STORAGE_KEY = 'farmacia_auth';

function leerSesionGuardada() {
  try {
    const crudo = localStorage.getItem(STORAGE_KEY);
    return crudo ? JSON.parse(crudo) : { token: null, usuario: null };
  } catch (err) {
    return { token: null, usuario: null };
  }
}

const state = reactive(leerSesionGuardada());

/**
 * Persiste el estado actual de sesion (token + usuario) en localStorage
 * para que sobreviva a un recargo de pagina.
 *
 * @returns {void}
 **/
function guardarSesion() {
  if (state.token) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: state.token, usuario: state.usuario }));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

/**
 * Inicia sesion contra POST /api/auth/login y guarda el token y el
 * usuario tanto en memoria como en localStorage.
 *
 * @param {string} usuario nombre de usuario
 * @param {string} password contrasena en texto plano
 * @returns {Promise<void>} lanza el error del backend si las credenciales son invalidas
 **/
async function login(usuario, password) {
  const { data } = await api.post('/auth/login', { usuario, password });
  state.token = data.token;
  state.usuario = data.usuario;
  guardarSesion();
}

/**
 * Cierra la sesion actual, limpiando el estado en memoria y en localStorage.
 *
 * @returns {void}
 **/
function logout() {
  state.token = null;
  state.usuario = null;
  guardarSesion();
}

const estaAutenticado = computed(() => Boolean(state.token));

export function useAuthStore() {
  return {
    state,
    estaAutenticado,
    login,
    logout,
  };
}
