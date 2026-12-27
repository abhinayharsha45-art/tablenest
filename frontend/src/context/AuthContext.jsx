import { createContext, useContext, useState } from 'react';
import api, { getUser, saveUser } from '../api/axios';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getUser); // survives a page refresh

  const store = (data) => { saveUser(data); setUser(data); return data; };
  const login = async (email, password) => store((await api.post('/auth/login', { email, password })).data);
  const signup = async (form) => store((await api.post('/auth/signup', form)).data);
  const logout = () => store(null);

  return <AuthContext.Provider value={{ user, login, signup, logout }}>{children}</AuthContext.Provider>;
}
