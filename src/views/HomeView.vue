<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Sistema de Farmacia</h1>
        <p class="page-subtitle">Panel administrativo &mdash; Progra Comercial 2026</p>
      </div>
      <div class="table-actions">
        <RouterLink to="/ventas/nueva" class="btn btn-primary">+ Nueva Venta</RouterLink>
        <RouterLink to="/compras/nueva" class="btn btn-primary">+ Nueva Compra</RouterLink>
      </div>
    </div>

    <!-- Alertas -->
    <div class="alert-grid">
      <div class="card alert-card">
        <div class="alert-card-header">
          <h3>Proximos a vencer</h3>
          <span class="page-subtitle">siguientes 30 dias</span>
        </div>
        <div v-if="cargandoAlertas" class="loading-state">Cargando...</div>
        <div v-else-if="errorAlertas" class="alert">{{ errorAlertas }}</div>
        <div v-else-if="lotesPorVencer.length === 0" class="empty-state">Todo en orden. No hay lotes proximos a vencer.</div>
        <ul v-else class="alert-list">
          <li v-for="lote in lotesPorVencer" :key="lote.id_lote">
            <span>{{ lote.medicamento?.nombre_medicamento || `Lote #${lote.id_lote}` }}</span>
            <span class="badge badge-off">vence {{ lote.fecha_vencimiento }}</span>
          </li>
        </ul>
      </div>

      <div class="card alert-card">
        <div class="alert-card-header">
          <h3>Stock bajo</h3>
          <span class="page-subtitle">existencia &le; stock minimo</span>
        </div>
        <div v-if="cargandoAlertas" class="loading-state">Cargando...</div>
        <div v-else-if="errorAlertas" class="alert">{{ errorAlertas }}</div>
        <div v-else-if="medicamentosStockBajo.length === 0" class="empty-state">Todo en orden. No hay medicamentos con stock bajo.</div>
        <ul v-else class="alert-list">
          <li v-for="med in medicamentosStockBajo" :key="med.id_medicamento">
            <span>{{ med.nombre_medicamento }}</span>
            <span class="badge badge-off">{{ med.existencia_total_medicamento }} / min {{ med.stock_minimo }}</span>
          </li>
        </ul>
      </div>
    </div>

    <!-- Reportes -->
    <div class="report-grid">
      <div class="card report-card">
        <div class="alert-card-header">
          <h3>Reporte de ventas</h3>
        </div>
        <div class="report-filters">
          <div class="field">
            <label>Desde</label>
            <input type="date" v-model="desde" @change="cargarReporteVentas" />
          </div>
          <div class="field">
            <label>Hasta</label>
            <input type="date" v-model="hasta" @change="cargarReporteVentas" />
          </div>
        </div>

        <div v-if="cargandoReporte" class="loading-state">Cargando reporte...</div>
        <div v-else-if="errorReporte" class="alert">{{ errorReporte }}</div>
        <template v-else-if="reporteVentas">
          <div class="report-summary">
            <div>
              <div class="page-subtitle">Total vendido</div>
              <div class="report-number">Q{{ Number(reporteVentas.total_vendido).toFixed(2) }}</div>
            </div>
            <div>
              <div class="page-subtitle">Cantidad de ventas</div>
              <div class="report-number">{{ reporteVentas.cantidad_ventas }}</div>
            </div>
          </div>

          <div v-if="reporteVentas.detalle_por_dia.length === 0" class="empty-state">
            No hay ventas en el rango seleccionado.
          </div>
          <ul v-else class="alert-list">
            <li v-for="fila in reporteVentas.detalle_por_dia" :key="fila.dia">
              <span>{{ fila.dia }}</span>
              <span class="mono">{{ fila.cantidad_ventas }} venta(s) &middot; Q{{ Number(fila.total_vendido).toFixed(2) }}</span>
            </li>
          </ul>
        </template>
      </div>

      <div class="card report-card">
        <div class="alert-card-header">
          <h3>Ranking de proveedores</h3>
        </div>
        <div v-if="cargandoRanking" class="loading-state">Cargando...</div>
        <div v-else-if="errorRanking" class="alert">{{ errorRanking }}</div>
        <div v-else-if="rankingProveedores.length === 0" class="empty-state">Aun no hay compras registradas.</div>
        <table v-else>
          <thead>
            <tr>
              <th>Proveedor</th>
              <th>Total adquirido</th>
              <th>Cantidad</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(prov, idx) in rankingProveedores" :key="prov.id_proveedor">
              <td>{{ idx + 1 }}. {{ prov.nombre_proveedor }}</td>
              <td class="mono">Q{{ Number(prov.total_adquirido_proveedor).toFixed(2) }}</td>
              <td class="mono">{{ prov.cantidad_adquirido_proveedor }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Accesos rapidos -->
    <h3 style="margin: 28px 0 4px;">Modulos</h3>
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
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { entities } from '../config/entities';
import api from '../api/axios';

const lotesPorVencer = ref([]);
const medicamentosStockBajo = ref([]);
const cargandoAlertas = ref(false);
const errorAlertas = ref('');

const reporteVentas = ref(null);
const cargandoReporte = ref(false);
const errorReporte = ref('');

const rankingProveedores = ref([]);
const cargandoRanking = ref(false);
const errorRanking = ref('');

function formatoFecha(fecha) {
  return fecha.toISOString().slice(0, 10);
}

const hoy = new Date();
const hace30Dias = new Date();
hace30Dias.setDate(hoy.getDate() - 30);

const desde = ref(formatoFecha(hace30Dias));
const hasta = ref(formatoFecha(hoy));

/**
 * Carga en paralelo las alertas de lotes proximos a vencer y de
 * medicamentos con stock bajo, para mostrarlas en el dashboard.
 *
 * @returns {Promise<void>} vacio, actualiza los refs reactivos con el resultado
 **/
async function cargarAlertas() {
  cargandoAlertas.value = true;
  errorAlertas.value = '';
  try {
    const [lotesRes, stockRes] = await Promise.all([
      api.get('/lotes/por-vencer', { params: { dias: 30 } }),
      api.get('/medicamentos/stock-bajo'),
    ]);
    lotesPorVencer.value = lotesRes.data;
    medicamentosStockBajo.value = stockRes.data;
  } catch (err) {
    errorAlertas.value = 'No se pudieron cargar las alertas.';
  } finally {
    cargandoAlertas.value = false;
  }
}

/**
 * Carga el reporte de ventas para el rango de fechas seleccionado.
 *
 * @returns {Promise<void>} vacio, actualiza reporteVentas con el resultado
 **/
async function cargarReporteVentas() {
  if (!desde.value || !hasta.value) return;
  cargandoReporte.value = true;
  errorReporte.value = '';
  try {
    const { data } = await api.get('/reportes/ventas', { params: { desde: desde.value, hasta: hasta.value } });
    reporteVentas.value = data;
  } catch (err) {
    errorReporte.value = 'No se pudo cargar el reporte de ventas.';
  } finally {
    cargandoReporte.value = false;
  }
}

/**
 * Carga el ranking de proveedores ordenado por total adquirido.
 *
 * @returns {Promise<void>} vacio, actualiza rankingProveedores con el resultado
 **/
async function cargarRankingProveedores() {
  cargandoRanking.value = true;
  errorRanking.value = '';
  try {
    const { data } = await api.get('/reportes/proveedores');
    rankingProveedores.value = data;
  } catch (err) {
    errorRanking.value = 'No se pudo cargar el ranking de proveedores.';
  } finally {
    cargandoRanking.value = false;
  }
}

onMounted(() => {
  cargarAlertas();
  cargarReporteVentas();
  cargarRankingProveedores();
});
</script>

<style scoped>
.alert-grid,
.report-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 20px;
}

@media (max-width: 900px) {
  .alert-grid,
  .report-grid {
    grid-template-columns: 1fr;
  }
}

.alert-card,
.report-card {
  padding: 18px 20px;
}

.alert-card-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 12px;
}

.alert-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 260px;
  overflow-y: auto;
}

.alert-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  background: var(--surface-2);
  border-radius: 8px;
  font-size: 13px;
}

.report-filters {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.report-filters .field {
  flex: 1;
}

.report-summary {
  display: flex;
  gap: 28px;
  margin-bottom: 16px;
}

.report-number {
  font-size: 22px;
  font-weight: 700;
  margin-top: 2px;
}
</style>
