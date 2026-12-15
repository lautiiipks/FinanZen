import {
  ACCOUNT_TYPES,
  MOVEMENT_TYPES
} from '../models/mock-references.js';

export const REQUIRED_MOVEMENT_FIELDS = [
  'usuario_id',
  'cuenta_id',
  'categoria_id',
  'tipo',
  'monto',
  'fecha'
];

export const UPDATABLE_MOVEMENT_FIELDS = [
  'usuario_id',
  'cuenta_id',
  'categoria_id',
  'tipo',
  'monto',
  'descripcion',
  'fecha'
];

const MAX_NUMERIC_12_2 = 9999999999.99;

/** Verifica si un valor está vacío o ausente para campos obligatorios. */
export const isMissingValue = (value) => {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string' && value.trim() === '') return true;
  return false;
};

/** Valida formato YYYY-MM-DD y existencia real de la fecha en calendario. */
export const isValidIsoDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

/** Parsea y valida monto > 0 dentro de numeric(12,2). */
export const parseValidAmount = (value) => {
  if (typeof value === 'boolean' || (typeof value === 'string' && value.trim() === '')) {
    return null;
  }

  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0 || num > MAX_NUMERIC_12_2) {
    return null;
  }

  return Number(num.toFixed(2));
};

/** Envía una respuesta uniforme envuelta en { status, data }. */
export const sendResponse = (res, statusCode, status, data, message) => {
  const payload = { status, data };
  if (message) payload.message = message;
  return res.status(statusCode).json(payload);
};

/**
 * Valida campos obligatorios, enums, reglas de negocio y referencias de un movimiento
 * (usado en create y sobre el estado resultante de PATCH).
 */
export const validateMovementState = async (movement, model) => {
  const missing = REQUIRED_MOVEMENT_FIELDS.filter((field) => isMissingValue(movement[field]));
  if (missing.length > 0) {
    return {
      error: `Faltan campos obligatorios: ${missing.join(', ')}`
    };
  }

  if (typeof movement.tipo !== 'string' || !MOVEMENT_TYPES.includes(movement.tipo)) {
    return {
      error: `El campo 'tipo' debe ser uno de: ${MOVEMENT_TYPES.join(', ')}`
    };
  }

  const parsedAmount = parseValidAmount(movement.monto);
  if (parsedAmount === null) {
    return {
      error: "El campo 'monto' debe ser un número mayor a 0 (máximo numeric(12,2))"
    };
  }

  if (!isValidIsoDate(movement.fecha)) {
    return {
      error: "El campo 'fecha' debe tener formato válido YYYY-MM-DD"
    };
  }

  if (
    movement.descripcion !== undefined &&
    movement.descripcion !== null &&
    typeof movement.descripcion !== 'string'
  ) {
    return {
      error: "El campo 'descripcion' debe ser texto o null"
    };
  }

  const [user, account, category] = await Promise.all([
    model.findUserById(movement.usuario_id),
    model.findAccountById(movement.cuenta_id),
    model.findCategoryById(movement.categoria_id)
  ]);

  if (!user) {
    return { error: 'El usuario especificado no existe' };
  }

  if (!account || !account.activa) {
    return { error: 'La cuenta especificada no existe o está inactiva' };
  }

  if (typeof account.tipo !== 'string' || !ACCOUNT_TYPES.includes(account.tipo)) {
    return {
      error: `El medio de pago de la cuenta debe ser: ${ACCOUNT_TYPES.join(', ')}`
    };
  }

  if (account.usuario_id !== movement.usuario_id) {
    return { error: 'La cuenta no pertenece al usuario especificado' };
  }

  if (!category || !category.activa) {
    return { error: 'La categoría especificada no existe o está inactiva' };
  }

  if (category.tipo !== movement.tipo) {
    return {
      error: `La categoría '${category.nombre}' (${category.tipo}) no coincide con el tipo '${movement.tipo}'`
    };
  }

  return {
    data: {
      usuario_id: movement.usuario_id,
      cuenta_id: movement.cuenta_id,
      categoria_id: movement.categoria_id,
      tipo: movement.tipo,
      monto: parsedAmount,
      descripcion: movement.descripcion ?? null,
      fecha: movement.fecha
    }
  };
};
