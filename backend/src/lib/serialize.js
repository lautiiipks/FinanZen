const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Verifica si un valor es un UUID válido (v1-v8). */
export const isValidUuid = (value) =>
  typeof value === 'string' && UUID_REGEX.test(value);

/** Indica si un error de Prisma corresponde a registro inexistente (P2025). */
export const isPrismaNotFound = (error) => error?.code === 'P2025';

/** Convierte una fecha YYYY-MM-DD a Date en UTC o null si es inválida. */
export const toUtcDate = (value) => {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

/** Serializa una fecha (@db.Date) como "YYYY-MM-DD" en UTC. */
export const formatDate = (value) => {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string') return value.slice(0, 10);

  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, '0');
  const day = String(value.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/** Serializa una hora (@db.Time) como "HH:MM" en UTC. */
export const formatTime = (value) => {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string') return value.slice(0, 5);

  const hours = String(value.getUTCHours()).padStart(2, '0');
  const minutes = String(value.getUTCMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

/** Serializa un timestamp (@db.Timestamptz) como ISO string UTC. */
export const formatTimestamp = (value) => {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string') return value;
  return value.toISOString();
};

/** Convierte un Decimal de Prisma a number JS. */
export const toNumber = (value) => {
  if (value === null || value === undefined) return null;
  return Number(value);
};

/** Serializa un usuario respetando la forma del contrato. */
export const serializeUser = (user) => {
  if (!user) return null;
  return {
    id: user.id,
    nombre: user.nombre,
    email: user.email,
    created_at: formatTimestamp(user.created_at)
  };
};

/** Serializa una categoría respetando la forma del contrato. */
export const serializeCategory = (category) => {
  if (!category) return null;
  return {
    id: category.id,
    nombre: category.nombre,
    tipo: category.tipo,
    activa: category.activa
  };
};

/** Serializa una cuenta respetando la forma del contrato (incluye saldo si fue calculado). */
export const serializeAccount = (account, saldo) => {
  if (!account) return null;
  const serialized = {
    id: account.id,
    usuario_id: account.usuario_id,
    nombre: account.nombre,
    tipo: account.tipo,
    activa: account.activa,
    created_at: formatTimestamp(account.created_at)
  };

  if (saldo !== undefined) {
    serialized.saldo = toNumber(saldo);
  }

  return serialized;
};

/** Serializa un movimiento financiero respetando la forma del contrato. */
export const serializeMovement = (movement) => {
  if (!movement) return null;
  return {
    id: movement.id,
    usuario_id: movement.usuario_id,
    cuenta_id: movement.cuenta_id,
    categoria_id: movement.categoria_id,
    tipo: movement.tipo,
    monto: toNumber(movement.monto),
    descripcion: movement.descripcion ?? null,
    fecha: formatDate(movement.fecha),
    created_at: formatTimestamp(movement.created_at)
  };
};
