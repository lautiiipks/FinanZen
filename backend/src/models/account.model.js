import prisma from '../lib/prisma.js';
import {
  isPrismaNotFound,
  isValidUuid,
  serializeAccount,
  toNumber
} from '../lib/serialize.js';
import {
  ACCOUNT_TYPES,
  SEED_USER_ID,
  findReferenceUserById
} from './mock-references.js';

export { ACCOUNT_TYPES };

/** Calcula el saldo derivado por cuenta usando GROUP BY sobre movimiento (SUM ingresos - SUM gastos). */
const calculateBalancesByAccountIds = async (accountIds) => {
  const balances = new Map();
  if (accountIds.length === 0) return balances;

  const grouped = await prisma.movimiento.groupBy({
    by: ['cuenta_id', 'tipo'],
    where: { cuenta_id: { in: accountIds } },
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

  /** Lista todas las cuentas en PostgreSQL con su saldo derivado y filtros opcionales. */
  async findAll(filters = {}) {
    const where = {};

    if (filters.usuario_id) {
      if (!isValidUuid(filters.usuario_id)) return [];
      where.usuario_id = filters.usuario_id;
    }
    if (filters.tipo) where.tipo = filters.tipo;
    if (filters.activa !== undefined) where.activa = filters.activa;

    const accounts = await prisma.cuenta.findMany({
      where,
      orderBy: { created_at: 'asc' }
    });

    const balances = await calculateBalancesByAccountIds(accounts.map((acc) => acc.id));
    return accounts.map((acc) => serializeAccount(acc, balances.get(acc.id) ?? 0));
  },

  /** Obtiene una cuenta por su UUID con su saldo derivado o null si no existe / no es UUID válido. */
  async findById(id) {
    if (!isValidUuid(id)) return null;

    const account = await prisma.cuenta.findUnique({ where: { id } });
    if (!account) return null;

    const balances = await calculateBalancesByAccountIds([account.id]);
    return serializeAccount(account, balances.get(account.id) ?? 0);
  },

  /** Crea una nueva cuenta en PostgreSQL y la devuelve con saldo inicial 0. */
  async create(data) {
    const created = await prisma.cuenta.create({
      data: {
        usuario_id: data.usuario_id ?? SEED_USER_ID,
        nombre: data.nombre,
        tipo: data.tipo,
        activa: data.activa ?? true
      }
    });

    return serializeAccount(created, 0);
  },

  /** Actualiza parcialmente una cuenta existente por ID o devuelve null si no existe. */
  async update(id, updates) {
    if (!isValidUuid(id)) return null;

    const data = {};
    for (const field of ['nombre', 'tipo', 'activa', 'usuario_id']) {
      if (Object.hasOwn(updates, field)) {
        data[field] = updates[field];
      }
    }

    try {
      const updated = await prisma.cuenta.update({
        where: { id },
        data
      });

      const balances = await calculateBalancesByAccountIds([updated.id]);
      return serializeAccount(updated, balances.get(updated.id) ?? 0);
    } catch (error) {
      if (isPrismaNotFound(error)) return null;
      throw error;
    }
  },

  /** Verifica si la cuenta tiene movimientos asociados en PostgreSQL antes de eliminarla. */
  async hasMovements(id) {
    if (!isValidUuid(id)) return false;

    const count = await prisma.movimiento.count({ where: { cuenta_id: id } });
    return count > 0;
  },

  /** Elimina una cuenta por ID y devuelve el registro eliminado o null. */
  async remove(id) {
    if (!isValidUuid(id)) return null;

    try {
      const deleted = await prisma.cuenta.delete({ where: { id } });
      return serializeAccount(deleted);
    } catch (error) {
      if (isPrismaNotFound(error)) return null;
      throw error;
    }
  }
};
