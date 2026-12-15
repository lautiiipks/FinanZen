import api from './api.js';

const ENDPOINT = '/movements';

/** Obtiene todos los movimientos financieros (con filtros opcionales). */
export const getAll = async (params = {}) => {
  const res = await api.get(ENDPOINT, { params });
  return res.data.data;
};

/** Obtiene un movimiento financiero por su ID. */
export const getById = async (id) => {
  const res = await api.get(`${ENDPOINT}/${id}`);
  return res.data.data;
};

/** Crea un nuevo movimiento financiero. */
export const create = async (payload) => {
  const res = await api.post(ENDPOINT, payload);
  return res.data.data;
};

/** Actualiza parcialmente un movimiento existente mediante PATCH. */
export const update = async (id, payload) => {
  const res = await api.patch(`${ENDPOINT}/${id}`, payload);
  return res.data.data;
};

/** Elimina un movimiento financiero por su ID. */
export const remove = async (id) => {
  const res = await api.delete(`${ENDPOINT}/${id}`);
  return res.data.data;
};
