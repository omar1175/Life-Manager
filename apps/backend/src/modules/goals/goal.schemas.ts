import { z } from 'zod';

const categoryEnum = z.enum([
  'career',
  'learning',
  'health',
  'finance',
  'relationships',
  'spirituality',
  'productivity',
  'personal',
]);
const priorityEnum = z.enum(['low', 'medium', 'high']);
const statusEnum = z.enum(['planned', 'active', 'completed', 'paused', 'cancelled']);

export const createGoalSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional(),
  category: categoryEnum,
  priority: priorityEnum,
  status: statusEnum.optional().default('planned'),
  targetDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)')
    .optional(),
  progress: z.number().int().min(0).max(100).optional().default(0),
});

export const updateGoalSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  category: categoryEnum.optional(),
  priority: priorityEnum.optional(),
  status: statusEnum.optional(),
  targetDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)')
    .nullable()
    .optional(),
  progress: z.number().int().min(0).max(100).optional(),
  archived: z.boolean().optional(),
});

export const goalQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  search: z.string().optional(),
  category: categoryEnum.optional(),
  status: statusEnum.optional(),
  priority: priorityEnum.optional(),
  archived: z.coerce.boolean().optional(),
  sortBy: z
    .enum(['targetDate', 'createdAt', 'progress', 'priority', 'title'])
    .optional()
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});
