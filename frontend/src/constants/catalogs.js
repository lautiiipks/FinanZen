// Catálogos de referencia alineados con backend/docs/modelo-de-datos.md y los mocks del backend
export const MOCK_USER_ID = '11111111-1111-4111-8111-111111111111';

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
    id: '22222222-2222-4222-8222-222222222221',
    nombre: 'Billetera Efectivo',
    tipo: 'efectivo'
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    nombre: 'Cuenta Bancaria',
    tipo: 'transferencia'
  }
];

export const CATEGORIES = [
  { id: '33333333-3333-4333-8333-333333333331', nombre: 'Salario', tipo: 'ingreso' },
  { id: '33333333-3333-4333-8333-333333333332', nombre: 'Freelance', tipo: 'ingreso' },
  { id: '33333333-3333-4333-8333-333333333333', nombre: 'Alimentación', tipo: 'gasto' },
  { id: '33333333-3333-4333-8333-333333333334', nombre: 'Servicios', tipo: 'gasto' },
  { id: '33333333-3333-4333-8333-333333333335', nombre: 'Transporte', tipo: 'gasto' }
];

/** Retorna la fecha local actual en formato YYYY-MM-DD. */
export const getTodayIsoDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
