import { ACCOUNT_TYPES, AccountModel } from '../models/account.model.js';
import { isMissingValue, sendResponse } from '../utils/movement-validation.js';

const REQUIRED_CREATE_FIELDS = ['nombre', 'tipo'];
const UPDATABLE_FIELDS = ['nombre', 'tipo', 'activa'];

/** Valida los campos de una cuenta y la pertenencia al usuario autenticado. */
const validateAccountState = async (account, userId) => {
  const missing = REQUIRED_CREATE_FIELDS.filter((field) => isMissingValue(account[field]));
  if (missing.length > 0) {
    return {
      error: `Faltan campos obligatorios: ${missing.join(', ')}`
    };
  }

  if (typeof account.nombre !== 'string' || account.nombre.trim() === '') {
    return {
      error: "El campo 'nombre' debe ser un texto no vacío"
    };
  }

  if (typeof account.tipo !== 'string' || !ACCOUNT_TYPES.includes(account.tipo)) {
    return {
      error: `El campo 'tipo' debe ser uno de: ${ACCOUNT_TYPES.join(', ')}`
    };
  }

  if (account.activa !== undefined && typeof account.activa !== 'boolean') {
    return {
      error: "El campo 'activa' debe ser booleano"
    };
  }

  const user = await AccountModel.findUserById(userId);
  if (!user) {
    return { error: 'El usuario autenticado no existe' };
  }

  return {
    data: {
      nombre: account.nombre.trim(),
      tipo: account.tipo,
      activa: account.activa ?? true
    }
  };
};

/** Lista todas las cuentas del usuario autenticado con filtros por tipo y activa. */
export const getAll = async (req, res) => {
  try {
    const { tipo, activa } = req.query;

    if (tipo !== undefined && !ACCOUNT_TYPES.includes(tipo)) {
      return sendResponse(
        res,
        400,
        'error',
        null,
        `El filtro 'tipo' debe ser uno de: ${ACCOUNT_TYPES.join(', ')}`
      );
    }

    let parsedActiva;
    if (activa !== undefined) {
      if (activa !== 'true' && activa !== 'false') {
        return sendResponse(
          res,
          400,
          'error',
          null,
          "El filtro 'activa' debe ser 'true' o 'false'"
        );
      }
      parsedActiva = activa === 'true';
    }

    const accounts = await AccountModel.findAll(
      { tipo, activa: parsedActiva },
      req.user.id
    );

    return sendResponse(res, 200, 'ok', accounts);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};

/** Obtiene una cuenta del usuario por su ID. */
export const getById = async (req, res) => {
  try {
    const account = await AccountModel.findById(req.params.id, req.user.id);

    if (!account) {
      return sendResponse(res, 404, 'error', null, 'Cuenta no encontrada');
    }

    return sendResponse(res, 200, 'ok', account);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};

/** Crea una nueva cuenta para el usuario autenticado. */
export const create = async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body
      : {};

    const validation = await validateAccountState(body, req.user.id);
    if (validation.error) {
      return sendResponse(res, 400, 'error', null, validation.error);
    }

    const created = await AccountModel.create(validation.data, req.user.id);
    return sendResponse(res, 201, 'ok', created);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};

/** Actualiza parcialmente una cuenta existente del usuario mediante PATCH. */
export const update = async (req, res) => {
  try {
    const existing = await AccountModel.findById(req.params.id, req.user.id);
    if (!existing) {
      return sendResponse(res, 404, 'error', null, 'Cuenta no encontrada');
    }

    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body
      : null;

    if (!body) {
      return sendResponse(res, 400, 'error', null, 'El cuerpo de la petición es inválido');
    }

    const patchData = {};
    for (const field of UPDATABLE_FIELDS) {
      if (Object.hasOwn(body, field)) {
        patchData[field] = body[field];
      }
    }

    if (Object.keys(patchData).length === 0) {
      return sendResponse(
        res,
        400,
        'error',
        null,
        'Debe enviar al menos un campo válido para actualizar'
      );
    }

    const validation = await validateAccountState(
      { ...existing, ...patchData },
      req.user.id
    );

    if (validation.error) {
      return sendResponse(res, 400, 'error', null, validation.error);
    }

    const updatesToPersist = {};
    for (const field of Object.keys(patchData)) {
      updatesToPersist[field] = validation.data[field];
    }

    const updated = await AccountModel.update(req.params.id, updatesToPersist, req.user.id);
    if (!updated) {
      return sendResponse(res, 404, 'error', null, 'Cuenta no encontrada');
    }

    return sendResponse(res, 200, 'ok', updated);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};

/** Elimina una cuenta del usuario si no tiene movimientos asociados. */
export const remove = async (req, res) => {
  try {
    const existing = await AccountModel.findById(req.params.id, req.user.id);
    if (!existing) {
      return sendResponse(res, 404, 'error', null, 'Cuenta no encontrada');
    }

    if (await AccountModel.hasMovements(req.params.id, req.user.id)) {
      return sendResponse(
        res,
        400,
        'error',
        null,
        'No se puede eliminar la cuenta porque tiene movimientos asociados. Podés desactivarla.'
      );
    }

    const deleted = await AccountModel.remove(req.params.id, req.user.id);
    if (!deleted) {
      return sendResponse(res, 404, 'error', null, 'Cuenta no encontrada');
    }

    return sendResponse(res, 200, 'ok', deleted);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};
