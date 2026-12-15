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
import { buildMovementUpdateData, buildMovementWhere } from './movement.model.js';

export { ACCOUNT_TYPES, CATEGORY_TYPES, MOVEMENT_TYPES };
export const EXPENSE_TYPE = 'gasto';

export const ExpenseModel = {
  /** Busca un usuario por ID para validar integridad referencial. */
  findUserById: findReferenceUserById,

  /** Busca una cuenta por ID verificando pertenencia al usuario. */
  findAccountById: findReferenceAccountById,

  /** Busca una categoría por ID para validar que corresponda a 'gasto'. */
  findCategoryById: findReferenceCategoryById,

  /** Lista todos los gastos del usuario aplicando filtros por cuenta, medio de pago, categoría y fecha. */
  async findAll(filters = {}, userId) {
    const where = buildMovementWhere({ ...filters, tipo: EXPENSE_TYPE }, userId);
    if (!where) return [];

    const paymentMethod = filters.tipo_cuenta ?? filters.medio_pago;
    if (paymentMethod) {
      where.cuenta = {
        ...where.cuenta,
        tipo: paymentMethod
      };
    }

    const rows = await prisma.movimiento.findMany({
      where,
      orderBy: [{ fecha: 'asc' }, { created_at: 'asc' }]
    });

    return rows.map(serializeMovement);
  },

  /** Obtiene un gasto del usuario por su UUID o null si no existe / es ajeno. */
  async findById(id, userId) {
    if (!isValidUuid(id) || !isValidUuid(userId)) return null;

    const expense = await prisma.movimiento.findFirst({
      where: {
        id,
        tipo: EXPENSE_TYPE,
        usuario_id: userId,
        cuenta: { usuario_id: userId }
      }
    });
    return serializeMovement(expense);
  },

  /** Inserta un nuevo gasto en PostgreSQL con tipo fijo 'gasto' y propietario desde userId. */
  async create(data, userId) {
    if (!isValidUuid(userId)) return null;

    const account = await findReferenceAccountById(data.cuenta_id, userId);
    if (!account) return null;

    const created = await prisma.movimiento.create({
      data: {
        usuario_id: userId,
        cuenta_id: data.cuenta_id,
        categoria_id: data.categoria_id,
        tipo: EXPENSE_TYPE,
        monto: String(data.monto),
        descripcion: data.descripcion ?? null,
        fecha: toUtcDate(data.fecha)
      }
    });

    return serializeMovement(created);
  },

  /** Actualiza parcialmente un gasto del usuario por ID o devuelve null si no existe / es ajeno. */
  async update(id, updates, userId) {
    if (!isValidUuid(id) || !isValidUuid(userId)) return null;

    const existing = await prisma.movimiento.findFirst({
      where: {
        id,
        tipo: EXPENSE_TYPE,
        usuario_id: userId,
        cuenta: { usuario_id: userId }
      },
      select: { id: true }
    });
    if (!existing) return null;

    try {
      const updated = await prisma.movimiento.update({
        where: { id },
        data: {
          ...buildMovementUpdateData(updates),
          tipo: EXPENSE_TYPE
        }
      });

      return serializeMovement(updated);
    } catch (error) {
      if (isPrismaNotFound(error)) return null;
      throw error;
    }
  },

  /** Elimina un gasto del usuario por ID y devuelve el registro eliminado o null. */
  async remove(id, userId) {
    if (!isValidUuid(id) || !isValidUuid(userId)) return null;

    const existing = await prisma.movimiento.findFirst({
      where: {
        id,
        tipo: EXPENSE_TYPE,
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
