import axios from 'axios';
const api = axios.create({ baseURL: '/api', withCredentials: true });
export const errorText = (err) =>
  err.response?.data?.errors?.[0]?.message ?? err.response?.data?.message ?? 'Cannot reach the server. Try again.';
export default api;
