/**
 * Definicion declarativa de cada entidad del sistema.
 * Una sola vista generica (EntityCrudView.vue) lee esta configuracion
 * para renderizar la tabla y el formulario de cada modulo, evitando
 * repetir 14 vistas casi identicas.
 *
 * Cada campo puede tener:
 *  - key: nombre de la propiedad (coincide con la columna del backend)
 *  - label: etiqueta visible
 *  - type: 'text' | 'number' | 'date' | 'boolean' | 'password' | 'fk'
 *  - fk: { entity: <key de otra entidad en este archivo>, labelField: <campo a mostrar en el select> }
 *  - required: boolean
 *  - hideInTable: boolean (oculta la columna en el listado, ej. password)
 */

export const entities = {
  'casas-medicas': {
    label: 'Casas Medicas',
    group: 'Catalogos',
    pk: 'id_casa_medica',
    titleField: 'nombre_casa_medica',
    fields: [
      { key: 'nombre_casa_medica', label: 'Nombre', type: 'text', required: true },
      { key: 'estado_casa_medica', label: 'Activo', type: 'boolean' },
    ],
  },
  'proveedores': {
    label: 'Proveedores',
    group: 'Catalogos',
    pk: 'id_proveedor',
    titleField: 'nombre_proveedor',
    fields: [
      { key: 'nombre_proveedor', label: 'Nombre', type: 'text', required: true },
      { key: 'telefono_proveedor', label: 'Telefono', type: 'text' },
      { key: 'direccion_proveedor', label: 'Direccion', type: 'text' },
      { key: 'correo_proveedor', label: 'Correo', type: 'text' },
      { key: 'total_adquirido_proveedor', label: 'Total adquirido', type: 'number' },
      { key: 'cantidad_adquirido_proveedor', label: 'Cantidad adquirida', type: 'number' },
      { key: 'id_casa_medica', label: 'Casa medica', type: 'fk', required: true, fk: { entity: 'casas-medicas', labelField: 'nombre_casa_medica' } },
      { key: 'estado_proveedor', label: 'Activo', type: 'boolean' },
    ],
  },
  'presentaciones': {
    label: 'Presentaciones',
    group: 'Catalogos',
    pk: 'id_presentacion',
    titleField: 'nombre_presentacion',
    fields: [
      { key: 'nombre_presentacion', label: 'Nombre', type: 'text', required: true },
      { key: 'estado_presentacion', label: 'Activo', type: 'boolean' },
    ],
  },
  'medicamentos': {
    label: 'Medicamentos',
    group: 'Catalogos',
    pk: 'id_medicamento',
    titleField: 'nombre_medicamento',
    fields: [
      { key: 'id_presentacion', label: 'Presentacion', type: 'fk', required: true, fk: { entity: 'presentaciones', labelField: 'nombre_presentacion' } },
      { key: 'codigo_barras_medicamento', label: 'Codigo de barras', type: 'text' },
      { key: 'nombre_medicamento', label: 'Nombre', type: 'text', required: true },
      { key: 'cantidad_por_paquete', label: 'Cant. por paquete', type: 'number' },
      { key: 'precio_mayorista', label: 'Precio mayorista', type: 'number' },
      { key: 'precio_minimo', label: 'Precio minimo', type: 'number' },
      { key: 'precio_venta', label: 'Precio venta', type: 'number' },
      { key: 'componente_activo', label: 'Componente activo', type: 'text' },
      { key: 'venta_libre', label: 'Venta libre', type: 'boolean' },
      { key: 'existencia_total_medicamento', label: 'Existencia total', type: 'number' },
      { key: 'estado_medicamento', label: 'Activo', type: 'boolean' },
    ],
  },
  'lotes': {
    label: 'Lotes',
    group: 'Catalogos',
    pk: 'id_lote',
    titleField: 'id_lote',
    fields: [
      { key: 'id_medicamento', label: 'Medicamento', type: 'fk', required: true, fk: { entity: 'medicamentos', labelField: 'nombre_medicamento' } },
      { key: 'fecha_vencimiento', label: 'Fecha vencimiento', type: 'date', required: true },
      { key: 'fecha_produccion', label: 'Fecha produccion', type: 'date' },
      { key: 'precio_lote', label: 'Precio de lote', type: 'number' },
      { key: 'existencia_lote', label: 'Existencia', type: 'number' },
      { key: 'estado_lote', label: 'Activo', type: 'boolean' },
    ],
  },
  'clientes': {
    label: 'Clientes',
    group: 'Catalogos',
    pk: 'id_cliente',
    titleField: 'nombre_cliente',
    fields: [
      { key: 'nombre_cliente', label: 'Nombre', type: 'text', required: true },
      { key: 'nit_cliente', label: 'NIT', type: 'text' },
      { key: 'estado_cliente', label: 'Activo', type: 'boolean' },
    ],
  },
  'roles': {
    label: 'Roles',
    group: 'Seguridad',
    pk: 'id_rol',
    titleField: 'nombre_rol',
    fields: [
      { key: 'nombre_rol', label: 'Nombre', type: 'text', required: true },
      { key: 'estado_rol', label: 'Activo', type: 'boolean' },
    ],
  },
  'usuarios': {
    label: 'Usuarios',
    group: 'Seguridad',
    pk: 'id_usuario',
    titleField: 'nombre_usuario',
    fields: [
      { key: 'id_rol', label: 'Rol', type: 'fk', required: true, fk: { entity: 'roles', labelField: 'nombre_rol' } },
      { key: 'usuario', label: 'Usuario', type: 'text', required: true },
      { key: 'password', label: 'Contrasena', type: 'password', required: true, hideInTable: true },
      { key: 'nombre_usuario', label: 'Nombre completo', type: 'text', required: true },
      { key: 'telefono_usuario', label: 'Telefono', type: 'text' },
      { key: 'correo_usuario', label: 'Correo', type: 'text' },
      { key: 'dpi_usuario', label: 'DPI', type: 'text' },
      { key: 'estado_usuario', label: 'Activo', type: 'boolean' },
    ],
  },
  'metodos-pago': {
    label: 'Metodos de Pago',
    group: 'Catalogos',
    pk: 'id_metodo_pago',
    titleField: 'nombre_metodo_pago',
    fields: [
      { key: 'nombre_metodo_pago', label: 'Nombre', type: 'text', required: true },
      { key: 'cuenta_metodo_pago', label: 'Cuenta', type: 'text' },
      { key: 'estado_metodo_pago', label: 'Activo', type: 'boolean' },
    ],
  },
  'compras': {
    label: 'Compras',
    group: 'Compras',
    pk: 'id_compra',
    titleField: 'id_compra',
    fields: [
      { key: 'id_proveedor', label: 'Proveedor', type: 'fk', required: true, fk: { entity: 'proveedores', labelField: 'nombre_proveedor' } },
      { key: 'fecha_compra', label: 'Fecha de compra', type: 'date', required: true },
      { key: 'total_compra', label: 'Total', type: 'number' },
      { key: 'estado_compra', label: 'Activo', type: 'boolean' },
    ],
  },
  'detalle-compras': {
    label: 'Detalle de Compras',
    group: 'Compras',
    pk: 'id_detalle_compra',
    titleField: 'id_detalle_compra',
    fields: [
      { key: 'id_compra', label: 'Compra', type: 'fk', required: true, fk: { entity: 'compras', labelField: 'id_compra' } },
      { key: 'id_proveedor', label: 'Proveedor', type: 'fk', required: true, fk: { entity: 'proveedores', labelField: 'nombre_proveedor' } },
      { key: 'id_medicamento', label: 'Medicamento', type: 'fk', required: true, fk: { entity: 'medicamentos', labelField: 'nombre_medicamento' } },
      { key: 'cantidad_compra', label: 'Cantidad', type: 'number', required: true },
      { key: 'subtotal_compra', label: 'Subtotal', type: 'number' },
      { key: 'estado_compra', label: 'Activo', type: 'boolean' },
    ],
  },
  'ventas': {
    label: 'Ventas',
    group: 'Ventas',
    pk: 'id_venta',
    titleField: 'id_venta',
    fields: [
      { key: 'id_cliente', label: 'Cliente', type: 'fk', required: true, fk: { entity: 'clientes', labelField: 'nombre_cliente' } },
      { key: 'id_usuario', label: 'Usuario', type: 'fk', required: true, fk: { entity: 'usuarios', labelField: 'nombre_usuario' } },
      { key: 'fecha_venta', label: 'Fecha de venta', type: 'date' },
      { key: 'total_venta', label: 'Total', type: 'number' },
      { key: 'estado_venta', label: 'Activo', type: 'boolean' },
    ],
  },
  'detalle-ventas': {
    label: 'Detalle de Ventas',
    group: 'Ventas',
    pk: 'id_detalle_venta',
    titleField: 'id_detalle_venta',
    fields: [
      { key: 'id_venta', label: 'Venta', type: 'fk', required: true, fk: { entity: 'ventas', labelField: 'id_venta' } },
      { key: 'id_medicamento', label: 'Medicamento', type: 'fk', required: true, fk: { entity: 'medicamentos', labelField: 'nombre_medicamento' } },
      { key: 'cantidad_detalle_venta', label: 'Cantidad', type: 'number', required: true },
      { key: 'subtotal_detalle_venta', label: 'Subtotal', type: 'number' },
      { key: 'estado_detalle_venta', label: 'Activo', type: 'boolean' },
    ],
  },
  'detalle-metodos-pago': {
    label: 'Detalle Metodos de Pago',
    group: 'Ventas',
    pk: 'id_detalle_metodos_pago',
    titleField: 'id_detalle_metodos_pago',
    fields: [
      { key: 'id_venta', label: 'Venta', type: 'fk', required: true, fk: { entity: 'ventas', labelField: 'id_venta' } },
      { key: 'id_metodo_pago', label: 'Metodo de pago', type: 'fk', required: true, fk: { entity: 'metodos-pago', labelField: 'nombre_metodo_pago' } },
      { key: 'cantidad_detalle_metodos_pago', label: 'Monto', type: 'number', required: true },
      { key: 'estado_detalle_metodos_pago', label: 'Activo', type: 'boolean' },
    ],
  },
};

// Orden y agrupacion para el menu de navegacion
export const navGroups = [
  {
    name: 'Catalogos',
    items: ['casas-medicas', 'proveedores', 'presentaciones', 'medicamentos', 'lotes', 'clientes', 'metodos-pago'],
  },
  {
    name: 'Compras',
    items: ['compras', 'detalle-compras'],
  },
  {
    name: 'Ventas',
    items: ['ventas', 'detalle-ventas', 'detalle-metodos-pago'],
  },
  {
    name: 'Seguridad',
    items: ['roles', 'usuarios'],
  },
];
