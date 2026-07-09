import { useState, useEffect, useCallback, type ReactNode } from 'react';
import type { AuthState, LoginCredentials, RegisterCredentials } from '../types/auth';
import { loginApi, registerApi, getStoredToken, removeToken, fetchCurrentUser } from '../api/auth';
import { AuthContext } from './AuthContextDef';

const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(initialState);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setState((prev) => ({ ...prev, isLoading: false }));
      return;
    }

    fetchCurrentUser(token)
      .then((user) => {
        setState({ user, token, isLoading: false, isAuthenticated: true });
      })
      .catch(() => {
        removeToken();
        setState({ user: null, token: null, isLoading: false, isAuthenticated: false });
      });
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const response = await loginApi(credentials);
    setState({
      user: response.user,
      token: response.token,
      isLoading: false,
      isAuthenticated: true,
    });
  }, []);

  const register = useCallback(async (credentials: RegisterCredentials) => {
    const response = await registerApi(credentials);
    setState({
      user: response.user,
      token: response.token,
      isLoading: false,
      isAuthenticated: true,
    });
  }, []);

  const logout = useCallback(() => {
    removeToken();
    setState({ user: null, token: null, isLoading: false, isAuthenticated: false });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
