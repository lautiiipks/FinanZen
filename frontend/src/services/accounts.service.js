import axios from 'axios';

const BASE_URL = '/api/accounts';

/** Obtiene todas las cuentas del usuario (con filtros opcionales). */
export const getAll = async (params = {}) => {
  const res = await axios.get(BASE_URL, { params });
  return res.data.data;
};

/** Obtiene una cuenta por su ID. */
export const getById = async (id) => {
  const res = await axios.get(`${BASE_URL}/${id}`);
  return res.data.data;
};

/** Crea una nueva cuenta. */
export const create = async (payload) => {
  const res = await axios.post(BASE_URL, payload);
  return res.data.data;
};

/** Actualiza parcialmente una cuenta existente mediante PATCH. */
export const update = async (id, payload) => {
  const res = await axios.patch(`${BASE_URL}/${id}`, payload);
  return res.data.data;
};

/** Elimina una cuenta por su ID. */
export const remove = async (id) => {
  const res = await axios.delete(`${BASE_URL}/${id}`);
  return res.data.data;
};
