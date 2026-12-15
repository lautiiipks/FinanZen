import { createRemoteJWKSet, jwtVerify } from 'jose';
import prisma from '../lib/prisma.js';
import { isValidUuid } from '../lib/serialize.js';
import { SEED_USER_ID } from '../models/mock-references.js';
import { sendResponse } from '../utils/movement-validation.js';

const ensuredUsers = new Set();
let cachedIssuer = null;
let cachedJwks = null;

/** Verifica en el arranque que SUPABASE_URL exista en entornos de producción. */
export const assertAuthEnvConfigured = () => {
  const supabaseUrl = (process.env.SUPABASE_URL || '').trim();
  if (!supabaseUrl && process.env.NODE_ENV === 'production') {
    throw new Error('SUPABASE_URL es obligatoria en producción.');
  }
};

/** Obtiene y cachea el JWKS remoto e issuer de Supabase Auth. */
const getSupabaseJwtVerifier = () => {
  const baseUrl = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  if (!baseUrl) return null;

  const issuer = `${baseUrl}/auth/v1`;
  if (cachedIssuer !== issuer || !cachedJwks) {
    cachedIssuer = issuer;
    cachedJwks = createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks.json`));
  }

  return { issuer, jwks: cachedJwks };
};

/** Asegura que el usuario autenticado tenga fila en la tabla usuario (upsert la primera vez). */
const ensureUserRow = async (userId, payload = {}) => {
  if (ensuredUsers.has(userId)) return;

  const rawEmail = typeof payload.email === 'string' ? payload.email.trim() : '';
  const email = rawEmail || `${userId}@finanzen.local`;
  const metadataName =
    payload.user_metadata?.nombre ||
    payload.user_metadata?.name ||
    payload.user_metadata?.full_name;
  const nombre =
    (typeof metadataName === 'string' && metadataName.trim()) ||
    (rawEmail ? rawEmail.split('@')[0] : '') ||
    'Usuario';

  try {
    await prisma.usuario.upsert({
      where: { id: userId },
      update: {},
      create: { id: userId, nombre, email }
    });
  } catch (error) {
    // Si otro usuario ya ocupaba el mismo email, garantiza el alta con email único por UUID
    if (error?.code === 'P2002') {
      await prisma.usuario.upsert({
        where: { id: userId },
        update: {},
        create: { id: userId, nombre, email: `${userId}@finanzen.local` }
      });
    } else {
      throw error;
    }
  }

  ensuredUsers.add(userId);
};

/**
 * Middleware de autenticación: verifica Bearer JWT con JWKS de Supabase Auth.
 * En desarrollo sin SUPABASE_URL usa el usuario del seed.
 */
export const requireAuth = async (req, res, next) => {
  try {
    const verifier = getSupabaseJwtVerifier();

    if (!verifier) {
      if (process.env.NODE_ENV === 'production') {
        return sendResponse(res, 500, 'error', null, 'Configuración de autenticación incompleta');
      }

      req.user = { id: SEED_USER_ID };
      await ensureUserRow(SEED_USER_ID, {
        email: 'demo@finanzen.app',
        user_metadata: { nombre: 'Usuario Demo' }
      });
      return next();
    }

    const authHeader = req.headers.authorization;
    if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
      return sendResponse(res, 401, 'error', null, 'Token de autenticación requerido');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return sendResponse(res, 401, 'error', null, 'Token de autenticación requerido');
    }

    let payload;
    try {
      const verified = await jwtVerify(token, verifier.jwks, {
        issuer: verifier.issuer,
        audience: 'authenticated'
      });
      payload = verified.payload;
    } catch {
      return sendResponse(res, 401, 'error', null, 'Token de autenticación inválido o expirado');
    }

    if (!isValidUuid(payload?.sub)) {
      return sendResponse(res, 401, 'error', null, 'Token de autenticación inválido');
    }

    req.user = { id: payload.sub };
    await ensureUserRow(payload.sub, payload);
    return next();
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno de autenticación');
  }
};
