import axios from 'axios';
import { API_URL } from '../config.js';
import supabase from '../lib/supabase.js';

export const api = axios.create({
  baseURL: `${API_URL}/api`
});

// Adjunta el access_token vigente de Supabase en cada request sin almacenar el token manualmente
api.interceptors.request.use(async (config) => {
  if (!supabase) return config;

  const {
    data: { session }
  } = await supabase.auth.getSession();

  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }

  return config;
});

export default api;
