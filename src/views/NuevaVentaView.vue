<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Nueva Venta</h1>
        <p class="page-subtitle">Registra una venta de mostrador con uno o varios medicamentos.</p>
      </div>
      <RouterLink to="/ventas" class="btn">&larr; Volver a ventas</RouterLink>
    </div>

    <div v-if="errorMessage" class="alert" style="margin-bottom: 16px;">{{ errorMessage }}</div>
    <div v-if="exito" class="card" style="padding: 18px 20px; margin-bottom: 16px; border-color: var(--accent);">
      Venta registrada correctamente. Redirigiendo...
    </div>

    <div class="venta-grid">
      <!-- Columna izquierda: cliente + medicamentos -->
      <div class="card panel">
        <h3 style="margin-bottom: 14px;">Datos de la venta</h3>
        <div class="field">
          <label>Cliente <span class="required">*</span></label>
          <select v-model="idCliente">
            <option value="" disabled>Selecciona un cliente</option>
            <option v-for="c in clientes" :key="c.id_cliente" :value="c.id_cliente">
              {{ c.nombre_cliente }} (#{{ c.id_cliente }})
            </option>
          </select>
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
              <div class="page-subtitle">Existencia: {{ med.existencia_total_medicamento }}</div>
            </div>
            <span class="mono">Q{{ Number(med.precio_venta).toFixed(2) }}</span>
          </li>
        </ul>
        <div v-else-if="busquedaMedicamento" class="empty-state">Sin resultados para "{{ busquedaMedicamento }}".</div>

        <div class="card" style="margin-top: 16px;">
          <table v-if="detalles.length">
            <thead>
              <tr>
                <th>Medicamento</th>
                <th>Cantidad</th>
                <th>Subtotal</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="linea in detalles" :key="linea.id_medicamento">
                <td>{{ linea.nombre_medicamento }}</td>
                <td>
                  <input
                    type="number"
                    min="1"
                    :max="linea.existencia_disponible"
                    v-model.number="linea.cantidad"
                    @change="normalizarCantidad(linea)"
                    style="width: 90px;"
                  />
                  <div class="page-subtitle">max {{ linea.existencia_disponible }}</div>
                </td>
                <td class="mono">Q{{ (linea.precio_venta * linea.cantidad).toFixed(2) }}</td>
                <td><button type="button" class="btn btn-sm btn-danger" @click="quitarDetalle(linea)">Quitar</button></td>
              </tr>
            </tbody>
          </table>
          <div v-else class="empty-state">Agrega medicamentos buscandolos arriba.</div>
        </div>
      </div>

      <!-- Columna derecha: pago -->
      <div class="card panel">
        <h3 style="margin-bottom: 14px;">Resumen</h3>
        <div class="report-summary">
          <div>
            <div class="page-subtitle">Total de la venta</div>
            <div class="report-number">Q{{ totalVenta.toFixed(2) }}</div>
          </div>
        </div>

        <h3 style="margin: 20px 0 10px;">Metodos de pago</h3>
        <div v-for="(pago, idx) in metodosPago" :key="idx" class="pago-row">
          <select v-model="pago.id_metodo_pago">
            <option value="" disabled>Metodo</option>
            <option v-for="m in metodosDePago" :key="m.id_metodo_pago" :value="m.id_metodo_pago">
              {{ m.nombre_metodo_pago }}
            </option>
          </select>
          <input type="number" min="0" step="0.01" v-model.number="pago.cantidad" placeholder="Monto" />
          <button type="button" class="btn btn-sm btn-danger" @click="quitarPago(idx)">&times;</button>
        </div>
        <button type="button" class="btn btn-sm" @click="agregarPago">+ Agregar metodo de pago</button>

        <div class="pago-balance" :class="{ ok: diferenciaPago === 0, bad: diferenciaPago !== 0 }">
          <span v-if="diferenciaPago === 0">Cuadra exactamente con el total.</span>
          <span v-else-if="diferenciaPago > 0">Falta Q{{ diferenciaPago.toFixed(2) }} por cubrir.</span>
          <span v-else>Sobran Q{{ Math.abs(diferenciaPago).toFixed(2) }} respecto al total.</span>
        </div>

        <button
          class="btn btn-primary"
          style="width: 100%; justify-content: center; margin-top: 18px;"
          :disabled="!puedeRegistrar || registrando"
          @click="registrarVenta"
        >
          {{ registrando ? 'Registrando...' : 'Registrar venta' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import api from '../api/axios';
import { useAuthStore } from '../store/auth';

const router = useRouter();
const { state } = useAuthStore();

const clientes = ref([]);
const idCliente = ref('');

const busquedaMedicamento = ref('');
const resultadosMedicamentos = ref([]);
const buscandoMedicamentos = ref(false);
let debounceTimer = null;

const detalles = reactive([]);

const metodosDePago = ref([]);
const metodosPago = reactive([]);

const errorMessage = ref('');
const registrando = ref(false);
const exito = ref(false);

const totalVenta = computed(() =>
  detalles.reduce((acc, linea) => acc + linea.precio_venta * linea.cantidad, 0)
);

const totalPagado = computed(() =>
  metodosPago.reduce((acc, pago) => acc + (Number(pago.cantidad) || 0), 0)
);

const diferenciaPago = computed(() => Math.round((totalVenta.value - totalPagado.value) * 100) / 100);

const puedeRegistrar = computed(() =>
  idCliente.value &&
  detalles.length > 0 &&
  metodosPago.length > 0 &&
  metodosPago.every((p) => p.id_metodo_pago && p.cantidad > 0) &&
  diferenciaPago.value === 0
);

async function cargarClientes() {
  const { data } = await api.get('/clientes');
  clientes.value = data;
}

async function cargarMetodosPago() {
  const { data } = await api.get('/metodos-pago');
  metodosDePago.value = data;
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
    if (existente.cantidad < existente.existencia_disponible) {
      existente.cantidad += 1;
    }
  } else if (med.existencia_total_medicamento > 0) {
    detalles.push({
      id_medicamento: med.id_medicamento,
      nombre_medicamento: med.nombre_medicamento,
      precio_venta: Number(med.precio_venta),
      existencia_disponible: med.existencia_total_medicamento,
      cantidad: 1,
    });
  }
  busquedaMedicamento.value = '';
  resultadosMedicamentos.value = [];
}

function normalizarCantidad(linea) {
  if (!linea.cantidad || linea.cantidad < 1) linea.cantidad = 1;
  if (linea.cantidad > linea.existencia_disponible) linea.cantidad = linea.existencia_disponible;
}

function quitarDetalle(linea) {
  const idx = detalles.indexOf(linea);
  if (idx >= 0) detalles.splice(idx, 1);
}

function agregarPago() {
  metodosPago.push({ id_metodo_pago: '', cantidad: 0 });
}

function quitarPago(idx) {
  metodosPago.splice(idx, 1);
}

async function registrarVenta() {
  registrando.value = true;
  errorMessage.value = '';
  try {
    await api.post('/ventas/registrar', {
      id_cliente: idCliente.value,
      id_usuario: state.usuario.id_usuario,
      detalles: detalles.map((d) => ({ id_medicamento: d.id_medicamento, cantidad: d.cantidad })),
      metodos_pago: metodosPago.map((p) => ({ id_metodo_pago: p.id_metodo_pago, cantidad: p.cantidad })),
    });
    exito.value = true;
    setTimeout(() => router.push('/ventas'), 1200);
  } catch (err) {
    errorMessage.value = err.response?.data?.mensaje || 'No se pudo registrar la venta.';
  } finally {
    registrando.value = false;
  }
}

onMounted(() => {
  cargarClientes();
  cargarMetodosPago();
  agregarPago();
});
</script>

<style scoped>
.venta-grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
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

.pago-row {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  align-items: center;
}

.pago-row select {
  flex: 1.4;
}

.pago-row input {
  flex: 1;
}

.pago-balance {
  margin-top: 14px;
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
}

.pago-balance.ok {
  background: var(--accent-soft);
  color: var(--accent);
}

.pago-balance.bad {
  background: var(--danger-soft);
  color: var(--danger);
}
</style>
