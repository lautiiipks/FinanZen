// Catálogos de referencia alineados con backend/prisma/seed.js y backend/docs/modelo-de-datos.md
export const SEED_USER_ID = '00000000-0000-4000-8000-000000000001';
export const MOCK_USER_ID = SEED_USER_ID;

export const MOVEMENT_TYPES = [
  { value: 'gasto', label: 'Gasto' },
  { value: 'ingreso', label: 'Ingreso' }
];

export const ACCOUNT_TYPES = [
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'transferencia', label: 'Transferencia' }
];

export const ACCOUNTS = [
  {
    id: '00000000-0000-4000-8000-000000000101',
    nombre: 'Billetera Efectivo',
    tipo: 'efectivo'
  },
  {
    id: '00000000-0000-4000-8000-000000000102',
    nombre: 'Cuenta Bancaria',
    tipo: 'transferencia'
  }
];

export const CATEGORIES = [
  { id: '00000000-0000-4000-8000-000000000201', nombre: 'Salario', tipo: 'ingreso' },
  { id: '00000000-0000-4000-8000-000000000202', nombre: 'Freelance', tipo: 'ingreso' },
  { id: '00000000-0000-4000-8000-000000000203', nombre: 'Alimentación', tipo: 'gasto' },
  { id: '00000000-0000-4000-8000-000000000204', nombre: 'Servicios', tipo: 'gasto' },
  { id: '00000000-0000-4000-8000-000000000205', nombre: 'Transporte', tipo: 'gasto' }
];

/** Retorna la fecha local actual en formato YYYY-MM-DD. */
export const getTodayIsoDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/** Formatea una fecha YYYY-MM-DD o ISO a DD/MM/YYYY sin desfase por zona horaria. */
export const formatDisplayDate = (value) => {
  if (!value) return '—';
  const isoPart = String(value).slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoPart);
  if (!match) return isoPart;
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
};

/** Formatea un monto numérico positivo en formato moneda es-AR con 2 decimales. */
export const formatAmount = (value) => {
  const num = Number(value);
  const safe = Number.isFinite(num) ? Math.abs(num) : 0;
  return safe.toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};
