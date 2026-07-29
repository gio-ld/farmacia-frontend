<template>
  <div v-if="config">
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ config.label }}</h1>
        <p class="page-subtitle">{{ config.group }} &middot; {{ items.length }} registro(s)</p>
      </div>
      <button v-if="puedeEscribir" class="btn btn-primary" @click="openCreateModal">+ Nuevo</button>
    </div>

    <div v-if="errorMessage" class="alert" style="margin-bottom: 16px;">{{ errorMessage }}</div>

    <div class="card">
      <div v-if="loading" class="loading-state">Cargando registros...</div>

      <div v-else-if="items.length === 0" class="empty-state">
        No hay registros todavia. Crea el primero con el boton "+ Nuevo".
      </div>

      <table v-else>
        <thead>
          <tr>
            <th>{{ config.pk }}</th>
            <th v-for="f in visibleFields" :key="f.key">{{ f.label }}</th>
            <th style="text-align: right;">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item[config.pk]">
            <td class="mono">{{ item[config.pk] }}</td>
            <td v-for="f in visibleFields" :key="f.key">
              <span v-if="f.type === 'boolean'" class="badge" :class="item[f.key] ? 'badge-on' : 'badge-off'">
                {{ item[f.key] ? 'Activo' : 'Inactivo' }}
              </span>
              <span v-else-if="f.type === 'fk'" class="mono">
                {{ fkDisplay(f, item[f.key]) }}
              </span>
              <span v-else-if="f.type === 'number'" class="mono">
                {{ item[f.key] }}
              </span>
              <span v-else>{{ item[f.key] }}</span>
            </td>
            <td>
              <div class="table-actions">
                <button v-if="puedeEscribir" class="btn btn-sm" @click="openEditModal(item)">Editar</button>

                <template v-if="props.entityKey === 'ventas'">
                  <span v-if="!item.estado_venta" class="badge badge-off">Anulada</span>
                  <button v-else-if="puedeEscribir" class="btn btn-sm btn-danger" @click="askAnular(item)">Anular</button>
                </template>
                <button v-else-if="puedeEscribir" class="btn btn-sm btn-danger" @click="askDelete(item)">Eliminar</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal Crear / Editar -->
    <div v-if="showModal" class="modal-backdrop" @click.self="closeModal">
      <div class="modal">
        <div class="modal-header">
          <h3>{{ editingItem ? 'Editar' : 'Nuevo' }} &mdash; {{ config.label }}</h3>
          <button class="btn btn-ghost btn-sm" @click="closeModal">&times;</button>
        </div>
        <form @submit.prevent="saveItem">
          <div class="modal-body">
            <div v-if="formError" class="alert">{{ formError }}</div>

            <div class="field" v-for="f in config.fields" :key="f.key">
              <label>
                {{ f.label }} <span v-if="f.required" class="required">*</span>
              </label>

              <select v-if="f.type === 'fk'" v-model="form[f.key]" :required="f.required">
                <option value="" disabled>Selecciona {{ f.label.toLowerCase() }}</option>
                <option
                  v-for="opt in fkOptions[f.fk.entity] || []"
                  :key="opt[entities[f.fk.entity].pk]"
                  :value="opt[entities[f.fk.entity].pk]"
                >
                  {{ opt[f.fk.labelField] }} (#{{ opt[entities[f.fk.entity].pk] }})
                </option>
              </select>

              <div v-else-if="f.type === 'boolean'" class="checkbox-row">
                <input type="checkbox" v-model="form[f.key]" />
                <span>{{ form[f.key] ? 'Activo' : 'Inactivo' }}</span>
              </div>

              <input
                v-else
                :type="f.type === 'password' ? 'password' : f.type"
                v-model="form[f.key]"
                :required="f.required"
                :placeholder="f.type === 'password' && editingItem ? 'Dejar en blanco para no cambiar' : ''"
              />
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn" @click="closeModal">Cancelar</button>
            <button type="submit" class="btn btn-primary" :disabled="saving">
              {{ saving ? 'Guardando...' : 'Guardar' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Confirmar eliminacion -->
    <div v-if="deleteTarget" class="modal-backdrop" @click.self="deleteTarget = null">
      <div class="modal" style="max-width: 400px;">
        <div class="modal-header">
          <h3>Eliminar registro</h3>
        </div>
        <div class="modal-body">
          <p>
            Esta a punto de eliminar el registro
            <strong class="mono">#{{ deleteTarget[config.pk] }}</strong>. Esta accion no se puede deshacer.
          </p>
        </div>
        <div class="modal-footer">
          <button class="btn" @click="deleteTarget = null">Cancelar</button>
          <button class="btn btn-danger" @click="confirmDelete">Eliminar</button>
        </div>
      </div>
    </div>

    <!-- Modal Confirmar anulacion de venta -->
    <div v-if="anularTarget" class="modal-backdrop" @click.self="anularTarget = null">
      <div class="modal" style="max-width: 400px;">
        <div class="modal-header">
          <h3>Anular venta</h3>
        </div>
        <div class="modal-body">
          <p v-if="anularError" class="alert">{{ anularError }}</p>
          <p>
            Esta a punto de anular la venta
            <strong class="mono">#{{ anularTarget[config.pk] }}</strong>. Esto revertira el stock de los
            medicamentos vendidos. Esta accion no se puede deshacer.
          </p>
        </div>
        <div class="modal-footer">
          <button class="btn" @click="anularTarget = null">Cancelar</button>
          <button class="btn btn-danger" @click="confirmAnular" :disabled="anulando">
            {{ anulando ? 'Anulando...' : 'Anular venta' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue';
import api from '../api/axios';
import { entities } from '../config/entities';
import { useAuthStore } from '../store/auth';

const props = defineProps({
  entityKey: { type: String, required: true },
});

const { state } = useAuthStore();

// Entidades donde el rol Vendedor solo puede leer, no crear/editar/eliminar.
const ENTIDADES_RESTRINGIDAS_VENDEDOR = [
  'casas-medicas',
  'proveedores',
  'presentaciones',
  'medicamentos',
  'lotes',
  'compras',
  'detalle-compras',
  'roles',
  'usuarios',
  'metodos-pago',
  'detalle-metodos-pago',
];

const puedeEscribir = computed(() => {
  if (state.usuario?.rol !== 'Vendedor') return true;
  return !ENTIDADES_RESTRINGIDAS_VENDEDOR.includes(props.entityKey);
});

const config = computed(() => entities[props.entityKey]);
const visibleFields = computed(() => (config.value ? config.value.fields.filter((f) => !f.hideInTable) : []));

const items = ref([]);
const loading = ref(false);
const errorMessage = ref('');

const showModal = ref(false);
const editingItem = ref(null);
const form = reactive({});
const formError = ref('');
const saving = ref(false);

const deleteTarget = ref(null);

const anularTarget = ref(null);
const anularError = ref('');
const anulando = ref(false);

// Cache de listas relacionadas para los selects de llaves foraneas: { entityKey: [registros] }
const fkOptions = reactive({});

function buildEmptyForm() {
  const base = {};
  config.value.fields.forEach((f) => {
    base[f.key] = f.type === 'boolean' ? true : '';
  });
  return base;
}

async function loadItems() {
  loading.value = true;
  errorMessage.value = '';
  try {
    const { data } = await api.get(`/${props.entityKey}`);
    items.value = data;
  } catch (err) {
    errorMessage.value = 'No se pudieron cargar los registros. Verifica que el backend este corriendo.';
  } finally {
    loading.value = false;
  }
}

async function loadFkOptions() {
  const fkFields = config.value.fields.filter((f) => f.type === 'fk');
  await Promise.all(
    fkFields.map(async (f) => {
      if (fkOptions[f.fk.entity]) return;
      try {
        const { data } = await api.get(`/${f.fk.entity}`);
        fkOptions[f.fk.entity] = data;
      } catch (err) {
        fkOptions[f.fk.entity] = [];
      }
    })
  );
}

function fkDisplay(field, value) {
  const list = fkOptions[field.fk.entity] || [];
  const targetPk = entities[field.fk.entity].pk;
  const found = list.find((row) => row[targetPk] === value);
  if (!found) return value ?? '-';
  return `${found[field.fk.labelField]} (#${value})`;
}

async function reloadAll() {
  Object.keys(fkOptions).forEach((k) => delete fkOptions[k]);
  await Promise.all([loadItems(), loadFkOptions()]);
}

function openCreateModal() {
  editingItem.value = null;
  formError.value = '';
  Object.assign(form, buildEmptyForm());
  showModal.value = true;
}

function openEditModal(item) {
  editingItem.value = item;
  formError.value = '';
  const base = buildEmptyForm();
  config.value.fields.forEach((f) => {
    if (f.type === 'password') {
      base[f.key] = '';
    } else if (f.key in item) {
      base[f.key] = item[f.key];
    }
  });
  Object.assign(form, base);
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
}

async function saveItem() {
  saving.value = true;
  formError.value = '';
  try {
    const payload = { ...form };
    // No enviar password vacio al editar (para no sobreescribirlo)
    if ('password' in payload && editingItem.value && !payload.password) {
      delete payload.password;
    }
    if (editingItem.value) {
      await api.put(`/${props.entityKey}/${editingItem.value[config.value.pk]}`, payload);
    } else {
      await api.post(`/${props.entityKey}`, payload);
    }
    showModal.value = false;
    await loadItems();
  } catch (err) {
    formError.value = err.response?.data?.mensaje || 'Ocurrio un error al guardar el registro.';
  } finally {
    saving.value = false;
  }
}

function askDelete(item) {
  deleteTarget.value = item;
}

async function confirmDelete() {
  try {
    await api.delete(`/${props.entityKey}/${deleteTarget.value[config.value.pk]}`);
    deleteTarget.value = null;
    await loadItems();
  } catch (err) {
    errorMessage.value = 'No se pudo eliminar el registro (puede estar referenciado por otros datos).';
    deleteTarget.value = null;
  }
}

function askAnular(item) {
  anularError.value = '';
  anularTarget.value = item;
}

async function confirmAnular() {
  anulando.value = true;
  anularError.value = '';
  try {
    await api.put(`/ventas/${anularTarget.value[config.value.pk]}/anular`);
    anularTarget.value = null;
    await loadItems();
  } catch (err) {
    anularError.value = err.response?.data?.mensaje || 'No se pudo anular la venta.';
  } finally {
    anulando.value = false;
  }
}

onMounted(reloadAll);
watch(() => props.entityKey, reloadAll);
</script>
