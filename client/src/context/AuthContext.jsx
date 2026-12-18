import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined while checking the session
  useEffect(() => {
    const id = api.interceptors.response.use(undefined, (err) => {
      if (err.response?.status === 401) setUser(null);
      return Promise.reject(err);
    });
    api.get('/auth/me').then((res) => setUser(res.data.data)).catch(() => setUser(null));
    return () => api.interceptors.response.eject(id);
  }, []);
  const sign = async (path, body) => setUser((await api.post(`/auth/${path}`, body)).data.data);
  const logout = async () => { await api.post('/auth/logout'); setUser(null); };
  return <AuthContext.Provider value={{ user, setUser, sign, logout }}>{children}</AuthContext.Provider>;
}
