import {
  ACCOUNT_TYPES,
  EXPENSE_TYPE,
  ExpenseModel
} from '../models/expense.model.js';
import {
  UPDATABLE_MOVEMENT_FIELDS,
  isValidIsoDate,
  sendResponse,
  validateMovementState
} from '../utils/movement-validation.js';

/** Valida los parámetros de consulta para listar gastos según los enums y fechas del modelo. */
const validateExpenseFilters = (query) => {
  const {
    cuenta_id,
    categoria_id,
    tipo,
    tipo_cuenta,
    medio_pago,
    fecha,
    fecha_desde,
    fecha_hasta
  } = query;

  if (tipo !== undefined && tipo !== EXPENSE_TYPE) {
    return {
      error: `El filtro 'tipo' en gastos debe ser '${EXPENSE_TYPE}'`
    };
  }

  const paymentMethod = tipo_cuenta ?? medio_pago;
  if (
    paymentMethod !== undefined &&
    (typeof paymentMethod !== 'string' || !ACCOUNT_TYPES.includes(paymentMethod))
  ) {
    return {
      error: `El medio de pago debe ser uno de: ${ACCOUNT_TYPES.join(', ')}`
    };
  }

  if (tipo_cuenta !== undefined && medio_pago !== undefined && tipo_cuenta !== medio_pago) {
    return {
      error: "Los filtros 'tipo_cuenta' y 'medio_pago' no pueden contradecirse"
    };
  }

  for (const [label, value] of [
    ['fecha', fecha],
    ['fecha_desde', fecha_desde],
    ['fecha_hasta', fecha_hasta]
  ]) {
    if (value !== undefined && !isValidIsoDate(value)) {
      return {
        error: `El filtro '${label}' debe tener formato válido YYYY-MM-DD`
      };
    }
  }

  return {
    filters: {
      cuenta_id,
      categoria_id,
      tipo_cuenta,
      medio_pago,
      fecha,
      fecha_desde,
      fecha_hasta
    }
  };
};

/** Lista los gastos del usuario autenticado filtrando por cuenta, medio de pago, categoría y fecha. */
export const getAll = async (req, res) => {
  try {
    const validation = validateExpenseFilters(req.query);
    if (validation.error) {
      return sendResponse(res, 400, 'error', null, validation.error);
    }

    const expenses = await ExpenseModel.findAll(validation.filters, req.user.id);
    return sendResponse(res, 200, 'ok', expenses);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};

/** Obtiene un gasto del usuario por su ID. */
export const getById = async (req, res) => {
  try {
    const expense = await ExpenseModel.findById(req.params.id, req.user.id);

    if (!expense) {
      return sendResponse(res, 404, 'error', null, 'Gasto no encontrado');
    }

    return sendResponse(res, 200, 'ok', expense);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};

/** Crea un nuevo gasto para el usuario autenticado validando cuenta y categoría de gasto. */
export const create = async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body
      : {};

    if (body.tipo !== undefined && body.tipo !== EXPENSE_TYPE) {
      return sendResponse(
        res,
        400,
        'error',
        null,
        `El campo 'tipo' para gastos debe ser '${EXPENSE_TYPE}'`
      );
    }

    const validation = await validateMovementState(
      { ...body, tipo: EXPENSE_TYPE },
      ExpenseModel,
      req.user.id
    );

    if (validation.error) {
      return sendResponse(res, 400, 'error', null, validation.error);
    }

    const created = await ExpenseModel.create(validation.data, req.user.id);
    return sendResponse(res, 201, 'ok', created);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};

/** Actualiza parcialmente un gasto existente del usuario mediante PATCH. */
export const update = async (req, res) => {
  try {
    const existing = await ExpenseModel.findById(req.params.id, req.user.id);
    if (!existing) {
      return sendResponse(res, 404, 'error', null, 'Gasto no encontrado');
    }

    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body
      : null;

    if (!body) {
      return sendResponse(res, 400, 'error', null, 'El cuerpo de la petición es inválido');
    }

    if (Object.hasOwn(body, 'tipo') && body.tipo !== EXPENSE_TYPE) {
      return sendResponse(
        res,
        400,
        'error',
        null,
        `No se puede cambiar 'tipo' en gastos; debe permanecer como '${EXPENSE_TYPE}'`
      );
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
      { ...existing, ...patchData, tipo: EXPENSE_TYPE },
      ExpenseModel,
      req.user.id
    );

    if (validation.error) {
      return sendResponse(res, 400, 'error', null, validation.error);
    }

    const updatesToPersist = {};
    for (const field of Object.keys(patchData)) {
      updatesToPersist[field] = validation.data[field];
    }

    const updated = await ExpenseModel.update(req.params.id, updatesToPersist, req.user.id);
    if (!updated) {
      return sendResponse(res, 404, 'error', null, 'Gasto no encontrado');
    }

    return sendResponse(res, 200, 'ok', updated);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};

/** Elimina un gasto del usuario por su ID. */
export const remove = async (req, res) => {
  try {
    const deleted = await ExpenseModel.remove(req.params.id, req.user.id);

    if (!deleted) {
      return sendResponse(res, 404, 'error', null, 'Gasto no encontrado');
    }

    return sendResponse(res, 200, 'ok', deleted);
  } catch (error) {
    return sendResponse(res, 500, 'error', null, 'Error interno del servidor');
  }
};
