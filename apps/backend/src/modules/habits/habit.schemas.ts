import { z } from 'zod';

const categoryEnum = z.enum([
  'health',
  'learning',
  'career',
  'finance',
  'religion',
  'relationships',
  'mindfulness',
  'productivity',
  'personal',
]);
const frequencyEnum = z.enum(['daily', 'weekly', 'custom']);

export const createHabitSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional(),
  category: categoryEnum,
  frequency: frequencyEnum,
  targetPerWeek: z.number().int().min(1).max(7).optional(),
  reminderTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, 'Invalid time format (HH:MM)')
    .optional(),
});

export const updateHabitSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  category: categoryEnum.optional(),
  frequency: frequencyEnum.optional(),
  targetPerWeek: z.number().int().min(1).max(7).optional(),
  reminderTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, 'Invalid time format (HH:MM)')
    .nullable()
    .optional(),
  archived: z.boolean().optional(),
});

export const habitQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  search: z.string().optional(),
  category: categoryEnum.optional(),
  frequency: frequencyEnum.optional(),
  archived: z.coerce.boolean().optional(),
  sortBy: z
    .enum(['createdAt', 'title', 'currentStreak', 'longestStreak'])
    .optional()
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export const completeHabitSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)')
    .optional(),
  completed: z.boolean().optional().default(true),
});
