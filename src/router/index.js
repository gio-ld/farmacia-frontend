import { createRouter, createWebHistory } from 'vue-router';
import { entities } from '../config/entities';
import HomeView from '../views/HomeView.vue';
import EntityCrudView from '../views/EntityCrudView.vue';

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
    ...entityRoutes,
  ],
});

export default router;
