import { apiClient } from 'api-client';
import { getStoredToken } from './auth';
import type { Goal } from 'shared-types';

function requireToken(): string {
  const token = getStoredToken();
  if (!token) throw new Error('Not authenticated');
  return token;
}

export async function fetchGoals(params?: Record<string, string | number | boolean>) {
  return apiClient.getGoals(requireToken(), params);
}

export async function fetchGoal(id: string) {
  return apiClient.getGoal(requireToken(), id);
}

export async function createGoal(data: Partial<Goal>) {
  return apiClient.createGoal(requireToken(), data);
}

export async function editGoal(id: string, data: Partial<Goal>) {
  return apiClient.updateGoal(requireToken(), id, data);
}

export async function removeGoal(id: string) {
  return apiClient.deleteGoal(requireToken(), id);
}

export async function archiveGoalAction(id: string) {
  return apiClient.archiveGoal(requireToken(), id);
}
