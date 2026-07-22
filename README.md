# Frontend - Sistema de Farmacia (Progra Comercial 2026)

Aplicacion **Vue 3 + Vite** que consume la API REST del backend (Node.js + Express + Sequelize + MySQL).

## Instalacion

```bash
npm install
cp .env.example .env
# Ajusta VITE_API_URL si tu backend no corre en localhost:4000
```

## Ejecucion

```bash
npm run dev
```

Abre `http://localhost:5173`.

## Estructura

```
src/
  api/axios.js         # Instancia de Axios configurada con VITE_API_URL
  config/entities.js    # Definicion de cada entidad: campos, tipos y llaves foraneas
  router/index.js       # Rutas de Vue Router (una vista generica reutilizada por entidad)
  views/
    HomeView.vue
    EntityCrudView.vue  # Vista generica de listado + formulario CRUD
  components/
    NavBar.vue
  App.vue
  main.js
```

Se uso una unica vista generica (`EntityCrudView.vue`) alimentada por la configuracion de `config/entities.js`,
en lugar de repetir 14 vistas casi identicas, ya que todas las pantallas siguen el mismo patron: tabla +
formulario modal para crear/editar + eliminar, incluyendo los `select` para las llaves foraneas.
