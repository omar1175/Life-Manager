import { apiClient } from 'api-client';
import { getStoredToken } from './auth';
import type { Habit } from 'shared-types';

function requireToken(): string {
  const token = getStoredToken();
  if (!token) throw new Error('Not authenticated');
  return token;
}

export async function fetchHabits(params?: Record<string, string | number | boolean>) {
  return apiClient.getHabits(requireToken(), params);
}

export async function fetchHabit(id: string) {
  return apiClient.getHabit(requireToken(), id);
}

export async function createHabit(data: Partial<Habit>) {
  return apiClient.createHabit(requireToken(), data);
}

export async function editHabit(id: string, data: Partial<Habit>) {
  return apiClient.updateHabit(requireToken(), id, data);
}

export async function removeHabit(id: string) {
  return apiClient.deleteHabit(requireToken(), id);
}

export async function archiveHabitAction(id: string) {
  return apiClient.archiveHabit(requireToken(), id);
}

export async function completeHabit(id: string, data?: { date?: string; completed?: boolean }) {
  return apiClient.completeHabit(requireToken(), id, data);
}
