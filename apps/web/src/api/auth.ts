import { apiClient } from 'api-client';
import type { LoginCredentials, RegisterCredentials } from '../types/auth';

const TOKEN_KEY = 'lifeos_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function storeToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export async function loginApi(credentials: LoginCredentials) {
  const response = await apiClient.login(credentials.email, credentials.password);
  storeToken(response.token);
  return response;
}

export async function registerApi(credentials: RegisterCredentials) {
  const response = await apiClient.register(
    credentials.email,
    credentials.password,
    credentials.firstName,
    credentials.lastName
  );
  storeToken(response.token);
  return response;
}

export async function fetchCurrentUser(token: string) {
  return apiClient.getMe(token);
}
