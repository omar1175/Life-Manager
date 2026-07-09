import { createContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type {
  AuthContextType,
  AuthState,
  LoginCredentials,
  RegisterCredentials,
} from '../types/auth';
import { loginApi, registerApi, getStoredToken, removeToken, fetchCurrentUser } from '../api/auth';

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(initialState);

  useEffect(() => {
    getStoredToken()
      .then((token) => {
        if (!token) {
          setState((prev) => ({ ...prev, isLoading: false }));
          return;
        }
        return fetchCurrentUser(token)
          .then((user) => {
            setState({ user, token, isLoading: false, isAuthenticated: true });
          })
          .catch(() => {
            removeToken();
            setState({ user: null, token: null, isLoading: false, isAuthenticated: false });
          });
      })
      .catch(() => {
        setState((prev) => ({ ...prev, isLoading: false }));
      });
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const response = await loginApi(credentials.email, credentials.password);
    setState({
      user: response.user,
      token: response.token,
      isLoading: false,
      isAuthenticated: true,
    });
  }, []);

  const register = useCallback(async (credentials: RegisterCredentials) => {
    const response = await registerApi(
      credentials.email,
      credentials.password,
      credentials.firstName,
      credentials.lastName
    );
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
