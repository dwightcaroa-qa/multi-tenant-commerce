export type ModuleSettings = { enabled?: boolean; axes?: string[]; fields?: string[] };
export type ModuleConfig = Record<string, ModuleSettings>;

export function readModules(value: unknown): ModuleConfig {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return value as ModuleConfig;
}
export const isModuleOn = (modules: unknown, id: string) => readModules(modules)[id]?.enabled === true;

export const productStatuses = [
  { id: 'disponible', label: 'Disponible' },
  { id: 'reservado', label: 'Reservado' },
  { id: 'vendido', label: 'Vendido' },
] as const;
export const conditions = ['Como nuevo', 'Excelente', 'Buen estado', 'Con detalles'];

export type OrderStatus = 'pendiente' | 'pagado' | 'entregado' | 'cancelado';
export const orderStatuses: { id: OrderStatus; label: string }[] = [
  { id: 'pendiente', label: 'Pendiente' },
  { id: 'pagado', label: 'Pagado' },
  { id: 'entregado', label: 'Entregado' },
  { id: 'cancelado', label: 'Cancelado' },
];
/** Allowed transitions; mirrors set_store_order_status in the database. */
export const nextOrderStatuses: Record<OrderStatus, OrderStatus[]> = {
  pendiente: ['pagado', 'cancelado'],
  pagado: ['entregado', 'cancelado'],
  entregado: [],
  cancelado: [],
};
export const orderNumber = (n: number) => `#${String(n).padStart(3, '0')}`;

const storeTypeLabels: Record<string, string> = {
  calzado_usado: 'Calzado y moda circular',
  ropa_nueva: 'Moda e indumentaria',
  tecnologia: 'Tecnología y accesorios',
  comida: 'Gastronomía y pedidos',
  otro: 'Comercio local',
  servicio: 'Servicio',
};

export const storeTypeLabel = (type?: string | null) => (type && storeTypeLabels[type]) || 'Tienda online';
