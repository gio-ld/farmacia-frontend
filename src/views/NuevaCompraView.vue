<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Nueva Compra</h1>
        <p class="page-subtitle">Registra una compra a un proveedor y actualiza existencias y lotes.</p>
      </div>
      <RouterLink to="/compras" class="btn">&larr; Volver a compras</RouterLink>
    </div>

    <div v-if="errorMessage" class="alert" style="margin-bottom: 16px;">{{ errorMessage }}</div>
    <div v-if="exito" class="card" style="padding: 18px 20px; margin-bottom: 16px; border-color: var(--accent);">
      Compra registrada correctamente. Redirigiendo...
    </div>

    <div class="venta-grid">
      <div class="card panel">
        <h3 style="margin-bottom: 14px;">Datos de la compra</h3>
        <div class="field-row">
          <div class="field">
            <label>Proveedor <span class="required">*</span></label>
            <select v-model="idProveedor">
              <option value="" disabled>Selecciona un proveedor</option>
              <option v-for="p in proveedores" :key="p.id_proveedor" :value="p.id_proveedor">
                {{ p.nombre_proveedor }} (#{{ p.id_proveedor }})
              </option>
            </select>
          </div>
          <div class="field">
            <label>Fecha de compra <span class="required">*</span></label>
            <input type="date" v-model="fechaCompra" required />
          </div>
        </div>

        <h3 style="margin: 20px 0 10px;">Medicamentos</h3>
        <div class="field">
          <label>Buscar medicamento por nombre</label>
          <input type="text" v-model="busquedaMedicamento" placeholder="Ej. Paracetamol" />
        </div>

        <div v-if="buscandoMedicamentos" class="loading-state">Buscando...</div>
        <ul v-else-if="resultadosMedicamentos.length" class="resultado-list">
          <li v-for="med in resultadosMedicamentos" :key="med.id_medicamento" @click="agregarDetalle(med)">
            <div>
              <div>{{ med.nombre_medicamento }}</div>
              <div class="page-subtitle">Existencia actual: {{ med.existencia_total_medicamento }}</div>
            </div>
            <span class="mono">Q{{ Number(med.precio_mayorista).toFixed(2) }} (mayorista)</span>
          </li>
        </ul>
        <div v-else-if="busquedaMedicamento" class="empty-state">Sin resultados para "{{ busquedaMedicamento }}".</div>

        <div class="card" style="margin-top: 16px; overflow-x: auto;">
          <table v-if="detalles.length">
            <thead>
              <tr>
                <th>Medicamento</th>
                <th>Cantidad</th>
                <th>Precio unitario</th>
                <th>Vencimiento</th>
                <th>Produccion</th>
                <th>Subtotal</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="linea in detalles" :key="linea.id_medicamento">
                <td>{{ linea.nombre_medicamento }}</td>
                <td><input type="number" min="1" v-model.number="linea.cantidad" style="width: 80px;" /></td>
                <td><input type="number" min="0" step="0.01" v-model.number="linea.precio_unitario" style="width: 100px;" /></td>
                <td><input type="date" v-model="linea.fecha_vencimiento" style="width: 150px;" /></td>
                <td><input type="date" v-model="linea.fecha_produccion" style="width: 150px;" /></td>
                <td class="mono">Q{{ (linea.precio_unitario * linea.cantidad).toFixed(2) }}</td>
                <td><button type="button" class="btn btn-sm btn-danger" @click="quitarDetalle(linea)">Quitar</button></td>
              </tr>
            </tbody>
          </table>
          <div v-else class="empty-state">Agrega medicamentos buscandolos arriba.</div>
        </div>
      </div>

      <div class="card panel">
        <h3 style="margin-bottom: 14px;">Resumen</h3>
        <div class="report-summary">
          <div>
            <div class="page-subtitle">Total de la compra</div>
            <div class="report-number">Q{{ totalCompra.toFixed(2) }}</div>
          </div>
        </div>

        <button
          class="btn btn-primary"
          style="width: 100%; justify-content: center; margin-top: 18px;"
          :disabled="!puedeRegistrar || registrando"
          @click="registrarCompra"
        >
          {{ registrando ? 'Registrando...' : 'Registrar compra' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import api from '../api/axios';

const router = useRouter();

const proveedores = ref([]);
const idProveedor = ref('');
const fechaCompra = ref(new Date().toISOString().slice(0, 10));

const busquedaMedicamento = ref('');
const resultadosMedicamentos = ref([]);
const buscandoMedicamentos = ref(false);
let debounceTimer = null;

const detalles = reactive([]);

const errorMessage = ref('');
const registrando = ref(false);
const exito = ref(false);

const totalCompra = computed(() =>
  detalles.reduce((acc, linea) => acc + (Number(linea.precio_unitario) || 0) * (Number(linea.cantidad) || 0), 0)
);

const puedeRegistrar = computed(() =>
  idProveedor.value &&
  fechaCompra.value &&
  detalles.length > 0 &&
  detalles.every((d) => d.cantidad > 0 && d.precio_unitario >= 0)
);

async function cargarProveedores() {
  const { data } = await api.get('/proveedores');
  proveedores.value = data;
}

watch(busquedaMedicamento, (valor) => {
  clearTimeout(debounceTimer);
  if (!valor) {
    resultadosMedicamentos.value = [];
    return;
  }
  debounceTimer = setTimeout(async () => {
    buscandoMedicamentos.value = true;
    try {
      const { data } = await api.get('/medicamentos', { params: { buscar: valor } });
      resultadosMedicamentos.value = data;
    } catch (err) {
      resultadosMedicamentos.value = [];
    } finally {
      buscandoMedicamentos.value = false;
    }
  }, 300);
});

function agregarDetalle(med) {
  const existente = detalles.find((linea) => linea.id_medicamento === med.id_medicamento);
  if (existente) {
    existente.cantidad += 1;
  } else {
    detalles.push({
      id_medicamento: med.id_medicamento,
      nombre_medicamento: med.nombre_medicamento,
      cantidad: 1,
      precio_unitario: Number(med.precio_mayorista) || 0,
      fecha_vencimiento: '',
      fecha_produccion: '',
    });
  }
  busquedaMedicamento.value = '';
  resultadosMedicamentos.value = [];
}

function quitarDetalle(linea) {
  const idx = detalles.indexOf(linea);
  if (idx >= 0) detalles.splice(idx, 1);
}

async function registrarCompra() {
  registrando.value = true;
  errorMessage.value = '';
  try {
    await api.post('/compras/registrar', {
      id_proveedor: idProveedor.value,
      fecha_compra: fechaCompra.value,
      detalles: detalles.map((d) => ({
        id_medicamento: d.id_medicamento,
        cantidad: d.cantidad,
        precio_unitario: d.precio_unitario,
        fecha_vencimiento: d.fecha_vencimiento || undefined,
        fecha_produccion: d.fecha_produccion || undefined,
      })),
    });
    exito.value = true;
    setTimeout(() => router.push('/compras'), 1200);
  } catch (err) {
    errorMessage.value = err.response?.data?.mensaje || 'No se pudo registrar la compra.';
  } finally {
    registrando.value = false;
  }
}

onMounted(() => {
  cargarProveedores();
});
</script>

<style scoped>
.venta-grid {
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: 16px;
  align-items: start;
}

@media (max-width: 900px) {
  .venta-grid {
    grid-template-columns: 1fr;
  }
}

.panel {
  padding: 20px;
}

.field-row {
  display: flex;
  gap: 14px;
}

.field-row .field {
  flex: 1;
}

.resultado-list {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
  border: 1px solid var(--border);
  border-radius: 8px;
  overflow: hidden;
  max-height: 220px;
  overflow-y: auto;
}

.resultado-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  cursor: pointer;
  border-bottom: 1px solid var(--border);
  font-size: 13px;
}

.resultado-list li:last-child {
  border-bottom: none;
}

.resultado-list li:hover {
  background: var(--surface-2);
}
</style>
