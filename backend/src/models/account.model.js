import prisma from '../lib/prisma.js';
import {
  isPrismaNotFound,
  isValidUuid,
  serializeAccount,
  toNumber
} from '../lib/serialize.js';
import {
  ACCOUNT_TYPES,
  findReferenceUserById
} from './mock-references.js';

export { ACCOUNT_TYPES };

/** Calcula el saldo derivado por cuenta del usuario usando GROUP BY sobre movimiento. */
const calculateBalancesByAccountIds = async (accountIds, userId) => {
  const balances = new Map();
  if (accountIds.length === 0 || !isValidUuid(userId)) return balances;

  const grouped = await prisma.movimiento.groupBy({
    by: ['cuenta_id', 'tipo'],
    where: {
      cuenta_id: { in: accountIds },
      usuario_id: userId
    },
    _sum: { monto: true }
  });

  for (const row of grouped) {
    const current = balances.get(row.cuenta_id) ?? 0;
    const sumAmount = toNumber(row._sum.monto) || 0;
    const next = row.tipo === 'ingreso' ? current + sumAmount : current - sumAmount;
    balances.set(row.cuenta_id, Number(next.toFixed(2)));
  }

  return balances;
};

export const AccountModel = {
  /** Busca un usuario por ID para validar integridad referencial. */
  findUserById: findReferenceUserById,

  /** Lista todas las cuentas del usuario autenticado con su saldo derivado. */
  async findAll(filters = {}, userId) {
    if (!isValidUuid(userId)) return [];

    const where = { usuario_id: userId };
    if (filters.tipo) where.tipo = filters.tipo;
    if (filters.activa !== undefined) where.activa = filters.activa;

    const accounts = await prisma.cuenta.findMany({
      where,
      orderBy: { created_at: 'asc' }
    });

    const balances = await calculateBalancesByAccountIds(
      accounts.map((acc) => acc.id),
      userId
    );
    return accounts.map((acc) => serializeAccount(acc, balances.get(acc.id) ?? 0));
  },

  /** Obtiene una cuenta del usuario por su UUID o null si no existe / es ajena. */
  async findById(id, userId) {
    if (!isValidUuid(id) || !isValidUuid(userId)) return null;

    const account = await prisma.cuenta.findFirst({
      where: { id, usuario_id: userId }
    });
    if (!account) return null;

    const balances = await calculateBalancesByAccountIds([account.id], userId);
    return serializeAccount(account, balances.get(account.id) ?? 0);
  },

  /** Crea una nueva cuenta para el usuario autenticado y la devuelve con saldo 0. */
  async create(data, userId) {
    if (!isValidUuid(userId)) return null;

    const created = await prisma.cuenta.create({
      data: {
        usuario_id: userId,
        nombre: data.nombre,
        tipo: data.tipo,
        activa: data.activa ?? true
      }
    });

    return serializeAccount(created, 0);
  },

  /** Actualiza parcialmente una cuenta del usuario por ID o devuelve null si no existe / es ajena. */
  async update(id, updates, userId) {
    if (!isValidUuid(id) || !isValidUuid(userId)) return null;

    const existing = await prisma.cuenta.findFirst({
      where: { id, usuario_id: userId },
      select: { id: true }
    });
    if (!existing) return null;

    const data = {};
    for (const field of ['nombre', 'tipo', 'activa']) {
      if (Object.hasOwn(updates, field)) {
        data[field] = updates[field];
      }
    }

    try {
      const updated = await prisma.cuenta.update({
        where: { id },
        data
      });

      const balances = await calculateBalancesByAccountIds([updated.id], userId);
      return serializeAccount(updated, balances.get(updated.id) ?? 0);
    } catch (error) {
      if (isPrismaNotFound(error)) return null;
      throw error;
    }
  },

  /** Verifica si la cuenta del usuario tiene movimientos asociados antes de eliminarla. */
  async hasMovements(id, userId) {
    if (!isValidUuid(id) || !isValidUuid(userId)) return false;

    const count = await prisma.movimiento.count({
      where: { cuenta_id: id, usuario_id: userId }
    });
    return count > 0;
  },

  /** Elimina una cuenta del usuario por ID y devuelve el registro eliminado o null. */
  async remove(id, userId) {
    if (!isValidUuid(id) || !isValidUuid(userId)) return null;

    const existing = await prisma.cuenta.findFirst({
      where: { id, usuario_id: userId },
      select: { id: true }
    });
    if (!existing) return null;

    try {
      const deleted = await prisma.cuenta.delete({ where: { id } });
      return serializeAccount(deleted);
    } catch (error) {
      if (isPrismaNotFound(error)) return null;
      throw error;
    }
  }
};
