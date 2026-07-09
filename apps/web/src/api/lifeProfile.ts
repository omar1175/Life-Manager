import { apiClient } from 'api-client';
import { getStoredToken } from './auth';
import type { LifeProfile } from 'shared-types';

export async function fetchLifeProfile() {
  const token = getStoredToken();
  if (!token) throw new Error('Not authenticated');
  return apiClient.getLifeProfile(token);
}

export async function updateLifeProfile(data: Partial<LifeProfile>) {
  const token = getStoredToken();
  if (!token) throw new Error('Not authenticated');
  return apiClient.updateLifeProfile(token, data);
}
