import {
  MOVEMENT_TYPES,
  MovementModel
} from '../models/movement.model.js';
import {
  UPDATABLE_MOVEMENT_FIELDS,
  sendResponse,
  validateMovementState
} from '../utils/movement-validation.js';

/** Lista todos los movimientos financieros con soporte de filtros opcionales. */
export const getAll = async (req, res) => {
  try {
    const { tipo, usuario_id, cuenta_id, categoria_id, fecha_desde, fecha_hasta } = req.query;

    if (tipo && !MOVEMENT_TYPES.includes(tipo)) {
      return sendResponse(
        res,
        400,
        'error',
        null,
        `El filtro 'tipo' debe ser uno de: ${MOVEMENT_TYPES.join(', ')}`
      );
    }

    const movements = await MovementModel.findAll({
      tipo,
      usuario_id,
      cuenta_id,
      categoria_id,
      fecha_desde,
      fecha_hasta
    });

    return sendResponse(res, 200, 'ok', movements);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};

/** Obtiene un movimiento financiero por su ID. */
export const getById = async (req, res) => {
  try {
    const movement = await MovementModel.findById(req.params.id);

    if (!movement) {
      return sendResponse(res, 404, 'error', null, 'Movimiento no encontrado');
    }

    return sendResponse(res, 200, 'ok', movement);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};

/** Crea un nuevo movimiento financiero validando los campos obligatorios y reglas del modelo. */
export const create = async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body
      : {};
    const validation = await validateMovementState(body, MovementModel);

    if (validation.error) {
      return sendResponse(res, 400, 'error', null, validation.error);
    }

    const created = await MovementModel.create(validation.data);
    return sendResponse(res, 201, 'ok', created);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};

/** Actualiza parcialmente un movimiento existente mediante PATCH. */
export const update = async (req, res) => {
  try {
    const existing = await MovementModel.findById(req.params.id);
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
      MovementModel
    );

    if (validation.error) {
      return sendResponse(res, 400, 'error', null, validation.error);
    }

    const updatesToPersist = {};
    for (const field of Object.keys(patchData)) {
      updatesToPersist[field] = validation.data[field];
    }

    const updated = await MovementModel.update(req.params.id, updatesToPersist);
    return sendResponse(res, 200, 'ok', updated);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};

/** Elimina un movimiento financiero por su ID. */
export const remove = async (req, res) => {
  try {
    const deleted = await MovementModel.remove(req.params.id);

    if (!deleted) {
      return sendResponse(res, 404, 'error', null, 'Movimiento no encontrado');
    }

    return sendResponse(res, 200, 'ok', deleted);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};
