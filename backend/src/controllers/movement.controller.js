import {
  MOVEMENT_TYPES,
  MovementModel
} from '../models/movement.model.js';
import {
  UPDATABLE_MOVEMENT_FIELDS,
  sendResponse,
  validateMovementState
} from '../utils/movement-validation.js';

/** Lista los movimientos financieros del usuario autenticado con filtros opcionales. */
export const getAll = async (req, res) => {
  try {
    const { tipo, cuenta_id, categoria_id, fecha_desde, fecha_hasta } = req.query;

    if (tipo && !MOVEMENT_TYPES.includes(tipo)) {
      return sendResponse(
        res,
        400,
        'error',
        null,
        `El filtro 'tipo' debe ser uno de: ${MOVEMENT_TYPES.join(', ')}`
      );
    }

    const movements = await MovementModel.findAll(
      { tipo, cuenta_id, categoria_id, fecha_desde, fecha_hasta },
      req.user.id
    );

    return sendResponse(res, 200, 'ok', movements);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};

/** Obtiene un movimiento financiero del usuario por su ID. */
export const getById = async (req, res) => {
  try {
    const movement = await MovementModel.findById(req.params.id, req.user.id);

    if (!movement) {
      return sendResponse(res, 404, 'error', null, 'Movimiento no encontrado');
    }

    return sendResponse(res, 200, 'ok', movement);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};

/** Crea un nuevo movimiento financiero asignando el propietario desde req.user.id. */
export const create = async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body
      : {};
    const validation = await validateMovementState(body, MovementModel, req.user.id);

    if (validation.error) {
      return sendResponse(res, 400, 'error', null, validation.error);
    }

    const created = await MovementModel.create(validation.data, req.user.id);
    return sendResponse(res, 201, 'ok', created);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};

/** Actualiza parcialmente un movimiento existente del usuario mediante PATCH. */
export const update = async (req, res) => {
  try {
    const existing = await MovementModel.findById(req.params.id, req.user.id);
    if (!existing) {
      return sendResponse(res, 404, 'error', null, 'Movimiento no encontrado');
    }

    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body
      : null;

    if (!body) {
      return sendResponse(res, 400, 'error', null, 'El cuerpo de la petición es inválido');
    }

    const patchData = {};
    for (const field of UPDATABLE_MOVEMENT_FIELDS) {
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

    const validation = await validateMovementState(
      { ...existing, ...patchData },
      MovementModel,
      req.user.id
    );

    if (validation.error) {
      return sendResponse(res, 400, 'error', null, validation.error);
    }

    const updatesToPersist = {};
    for (const field of Object.keys(patchData)) {
      updatesToPersist[field] = validation.data[field];
    }

    const updated = await MovementModel.update(req.params.id, updatesToPersist, req.user.id);
    if (!updated) {
      return sendResponse(res, 404, 'error', null, 'Movimiento no encontrado');
    }

    return sendResponse(res, 200, 'ok', updated);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};

/** Elimina un movimiento financiero del usuario por su ID. */
export const remove = async (req, res) => {
  try {
    const deleted = await MovementModel.remove(req.params.id, req.user.id);

    if (!deleted) {
      return sendResponse(res, 404, 'error', null, 'Movimiento no encontrado');
    }

    return sendResponse(res, 200, 'ok', deleted);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};
