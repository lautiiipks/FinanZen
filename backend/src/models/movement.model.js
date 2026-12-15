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
  findReferenceAccountById,
  findReferenceCategoryById,
  findReferenceUserById
} from './mock-references.js';

export { ACCOUNT_TYPES, CATEGORY_TYPES, MOVEMENT_TYPES };

/** Construye el filtro Prisma `where` para movimientos del usuario autenticado. */
export const buildMovementWhere = (filters = {}, userId) => {
  if (!isValidUuid(userId)) return null;

  const where = {
    usuario_id: userId,
    cuenta: { usuario_id: userId }
  };

  for (const field of ['cuenta_id', 'categoria_id']) {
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

/** Construye los campos editables para actualizar un movimiento en Prisma (sin permitir cambiar propietario). */
export const buildMovementUpdateData = (updates) => {
  const data = {};

  for (const field of ['cuenta_id', 'categoria_id', 'tipo', 'descripcion']) {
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

  /** Busca una cuenta por ID verificando pertenencia al usuario. */
  findAccountById: findReferenceAccountById,

  /** Busca una categoría por ID para validar su tipo ('ingreso' | 'gasto'). */
  findCategoryById: findReferenceCategoryById,

  /** Lista todos los movimientos del usuario autenticado aplicando filtros opcionales. */
  async findAll(filters = {}, userId) {
    const where = buildMovementWhere(filters, userId);
    if (!where) return [];

    const rows = await prisma.movimiento.findMany({
      where,
      orderBy: [{ fecha: 'asc' }, { created_at: 'asc' }]
    });

    return rows.map(serializeMovement);
  },

  /** Obtiene un movimiento del usuario por su UUID o null si no existe / pertenece a otro usuario. */
  async findById(id, userId) {
    if (!isValidUuid(id) || !isValidUuid(userId)) return null;

    const movement = await prisma.movimiento.findFirst({
      where: {
        id,
        usuario_id: userId,
        cuenta: { usuario_id: userId }
      }
    });
    return serializeMovement(movement);
  },

  /** Inserta un nuevo movimiento en PostgreSQL asignando el propietario desde userId. */
  async create(data, userId) {
    if (!isValidUuid(userId)) return null;

    const account = await findReferenceAccountById(data.cuenta_id, userId);
    if (!account) return null;

    const created = await prisma.movimiento.create({
      data: {
        usuario_id: userId,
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

  /** Actualiza parcialmente un movimiento del usuario por ID o devuelve null si no existe / es ajeno. */
  async update(id, updates, userId) {
    if (!isValidUuid(id) || !isValidUuid(userId)) return null;

    const existing = await prisma.movimiento.findFirst({
      where: {
        id,
        usuario_id: userId,
        cuenta: { usuario_id: userId }
      },
      select: { id: true }
    });
    if (!existing) return null;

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

  /** Elimina un movimiento del usuario por ID y devuelve el registro eliminado o null. */
  async remove(id, userId) {
    if (!isValidUuid(id) || !isValidUuid(userId)) return null;

    const existing = await prisma.movimiento.findFirst({
      where: {
        id,
        usuario_id: userId,
        cuenta: { usuario_id: userId }
      },
      select: { id: true }
    });
    if (!existing) return null;

    try {
      const deleted = await prisma.movimiento.delete({ where: { id } });
      return serializeMovement(deleted);
    } catch (error) {
      if (isPrismaNotFound(error)) return null;
      throw error;
    }
  }
};
