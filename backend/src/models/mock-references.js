import prisma from '../lib/prisma.js';
import {
  isValidUuid,
  serializeAccount,
  serializeCategory,
  serializeUser
} from '../lib/serialize.js';

export const SEED_USER_ID = '00000000-0000-4000-8000-000000000001';

export const MOVEMENT_TYPES = Object.freeze(['ingreso', 'gasto']);
export const ACCOUNT_TYPES = Object.freeze(['efectivo', 'transferencia']);
export const CATEGORY_TYPES = Object.freeze(['ingreso', 'gasto']);

/** Busca un usuario por ID en PostgreSQL o devuelve null si no existe / no es UUID. */
export const findReferenceUserById = async (id) => {
  if (!isValidUuid(id)) return null;
  const user = await prisma.usuario.findUnique({ where: { id } });
  return serializeUser(user);
};

/** Busca una cuenta por ID verificando pertenencia al usuario autenticado. */
export const findReferenceAccountById = async (id, userId) => {
  if (!isValidUuid(id) || !isValidUuid(userId)) return null;
  const account = await prisma.cuenta.findFirst({
    where: { id, usuario_id: userId }
  });
  return serializeAccount(account);
};

/** Busca una categoría por ID en PostgreSQL o devuelve null si no existe / no es UUID. */
export const findReferenceCategoryById = async (id) => {
  if (!isValidUuid(id)) return null;
  const category = await prisma.categoria.findUnique({ where: { id } });
  return serializeCategory(category);
};
