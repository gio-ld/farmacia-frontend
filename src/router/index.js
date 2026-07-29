import { createRouter, createWebHistory } from 'vue-router';
import { entities } from '../config/entities';
import HomeView from '../views/HomeView.vue';
import EntityCrudView from '../views/EntityCrudView.vue';
import LoginView from '../views/LoginView.vue';
import NuevaVentaView from '../views/NuevaVentaView.vue';
import NuevaCompraView from '../views/NuevaCompraView.vue';
import { useAuthStore } from '../store/auth';

const entityRoutes = Object.keys(entities).map((key) => ({
  path: `/${key}`,
  name: key,
  component: EntityCrudView,
  props: { entityKey: key },
}));

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/ventas/nueva', name: 'nueva-venta', component: NuevaVentaView },
    { path: '/compras/nueva', name: 'nueva-compra', component: NuevaCompraView },
    ...entityRoutes,
  ],
});

router.beforeEach((to) => {
  const { estaAutenticado } = useAuthStore();

  if (to.path === '/login') {
    if (estaAutenticado.value) {
      return '/';
    }
    return true;
  }

  if (!estaAutenticado.value) {
    return '/login';
  }

  return true;
});

export default router;
