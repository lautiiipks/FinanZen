import prisma from '../lib/prisma.js';
import {
  isPrismaNotFound,
  isValidUuid,
  serializeMovement,
  toUtcDate
} from '../lib/serialize.js';
import {
  ACCOUNT_TYPES,
  CATEGORY_TYPES,
  MOVEMENT_TYPES,
  SEED_USER_ID,
  findReferenceAccountById,
  findReferenceCategoryById,
  findReferenceUserById
} from './mock-references.js';

export { ACCOUNT_TYPES, CATEGORY_TYPES, MOVEMENT_TYPES };

/** Construye el filtro Prisma `where` para movimientos; devuelve null si un filtro UUID o fecha es inválido. */
export const buildMovementWhere = (filters = {}) => {
  const where = {};

  for (const field of ['usuario_id', 'cuenta_id', 'categoria_id']) {
    if (filters[field]) {
      if (!isValidUuid(filters[field])) return null;
      where[field] = filters[field];
    }
  }

  if (filters.tipo) where.tipo = filters.tipo;

  if (filters.fecha) {
    const exactDate = toUtcDate(filters.fecha);
    if (!exactDate) return null;
    where.fecha = exactDate;
  } else if (filters.fecha_desde || filters.fecha_hasta) {
    where.fecha = {};
    if (filters.fecha_desde) {
      const from = toUtcDate(filters.fecha_desde);
      if (!from) return null;
      where.fecha.gte = from;
    }
    if (filters.fecha_hasta) {
      const to = toUtcDate(filters.fecha_hasta);
      if (!to) return null;
      where.fecha.lte = to;
    }
  }

  return where;
};

/** Construye los campos válidos para actualizar un movimiento en Prisma. */
export const buildMovementUpdateData = (updates) => {
  const data = {};

  for (const field of ['usuario_id', 'cuenta_id', 'categoria_id', 'tipo', 'descripcion']) {
    if (Object.hasOwn(updates, field)) {
      data[field] = updates[field];
    }
  }

  if (Object.hasOwn(updates, 'monto')) {
    data.monto = String(updates.monto);
  }

  if (Object.hasOwn(updates, 'fecha')) {
    data.fecha = toUtcDate(updates.fecha);
  }

  return data;
};

export const MovementModel = {
  /** Busca un usuario por ID para validar integridad referencial. */
  findUserById: findReferenceUserById,

  /** Busca una cuenta por ID para validar medio de pago y pertenencia. */
  findAccountById: findReferenceAccountById,

  /** Busca una categoría por ID para validar su tipo ('ingreso' | 'gasto'). */
  findCategoryById: findReferenceCategoryById,

  /** Lista todos los movimientos en PostgreSQL aplicando filtros opcionales. */
  async findAll(filters = {}) {
    const where = buildMovementWhere(filters);
    if (!where) return [];

    const rows = await prisma.movimiento.findMany({
      where,
      orderBy: [{ fecha: 'asc' }, { created_at: 'asc' }]
    });

    return rows.map(serializeMovement);
  },

  /** Obtiene un movimiento por su UUID o null si no existe / no es UUID válido. */
  async findById(id) {
    if (!isValidUuid(id)) return null;

    const movement = await prisma.movimiento.findUnique({ where: { id } });
    return serializeMovement(movement);
  },

  /** Inserta un nuevo movimiento en PostgreSQL. */
  async create(data) {
    const created = await prisma.movimiento.create({
      data: {
        usuario_id: data.usuario_id ?? SEED_USER_ID,
        cuenta_id: data.cuenta_id,
        categoria_id: data.categoria_id,
        tipo: data.tipo,
        monto: String(data.monto),
        descripcion: data.descripcion ?? null,
        fecha: toUtcDate(data.fecha)
      }
    });

    return serializeMovement(created);
  },

  /** Actualiza parcialmente un movimiento existente por ID o devuelve null si no existe. */
  async update(id, updates) {
    if (!isValidUuid(id)) return null;

    try {
      const updated = await prisma.movimiento.update({
        where: { id },
        data: buildMovementUpdateData(updates)
      });

      return serializeMovement(updated);
    } catch (error) {
      if (isPrismaNotFound(error)) return null;
      throw error;
    }
  },

  /** Elimina un movimiento por ID y devuelve el registro eliminado o null. */
  async remove(id) {
    if (!isValidUuid(id)) return null;

    try {
      const deleted = await prisma.movimiento.delete({ where: { id } });
      return serializeMovement(deleted);
    } catch (error) {
      if (isPrismaNotFound(error)) return null;
      throw error;
    }
  }
};
