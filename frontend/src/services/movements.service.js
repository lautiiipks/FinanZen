import axios from 'axios';

const BASE_URL = '/api/movements';

/** Obtiene todos los movimientos financieros (con filtros opcionales). */
export const getAll = async (params = {}) => {
  const res = await axios.get(BASE_URL, { params });
  return res.data.data;
};

/** Obtiene un movimiento financiero por su ID. */
export const getById = async (id) => {
  const res = await axios.get(`${BASE_URL}/${id}`);
  return res.data.data;
};

/** Crea un nuevo movimiento financiero. */
export const create = async (payload) => {
  const res = await axios.post(BASE_URL, payload);
  return res.data.data;
};

/** Actualiza parcialmente un movimiento existente mediante PATCH. */
export const update = async (id, payload) => {
  const res = await axios.patch(`${BASE_URL}/${id}`, payload);
  return res.data.data;
};

/** Elimina un movimiento financiero por su ID. */
export const remove = async (id) => {
  const res = await axios.delete(`${BASE_URL}/${id}`);
  return res.data.data;
};
