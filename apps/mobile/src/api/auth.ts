import { apiClient } from 'api-client';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'lifeos_token';

export async function getStoredToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function storeToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function removeToken(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch {
    // ignore
  }
}

export async function loginApi(email: string, password: string) {
  const response = await apiClient.login(email, password);
  await storeToken(response.token);
  return response;
}

export async function registerApi(
  email: string,
  password: string,
  firstName: string,
  lastName: string
) {
  const response = await apiClient.register(email, password, firstName, lastName);
  await storeToken(response.token);
  return response;
}

export async function fetchCurrentUser(token: string) {
  return apiClient.getMe(token);
}
