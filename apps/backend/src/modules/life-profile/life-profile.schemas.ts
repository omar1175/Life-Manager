import { z } from 'zod';

const lifeAreaSchema = z.object({
  area: z.enum([
    'career',
    'health',
    'learning',
    'finance',
    'relationships',
    'spirituality',
    'productivity',
  ]),
  currentLevel: z.number().int().min(1).max(10),
  targetLevel: z.number().int().min(1).max(10),
});

const personalValueSchema = z.object({
  name: z.string().min(1).max(100),
  order: z.number().int().min(1),
});

export const identitySchema = z.object({
  preferredName: z.string().max(100).optional().default(''),
  birthYear: z.number().int().min(1900).max(2100).optional().default(0),
  country: z.string().max(100).optional().default(''),
  timeZone: z.string().max(100).optional().default(''),
  occupation: z.string().max(100).optional().default(''),
});

export const dailyRoutineSchema = z.object({
  wakeUpTime: z.string().max(10).optional().default(''),
  sleepTime: z.string().max(10).optional().default(''),
  workHours: z.number().min(0).max(24).optional().default(0),
  studyHours: z.number().min(0).max(24).optional().default(0),
});

export const createLifeProfileSchema = z.object({
  identity: identitySchema.optional().default({}),
  dailyRoutine: dailyRoutineSchema.optional().default({}),
  lifeAreas: z.array(lifeAreaSchema).optional().default([]),
  personalValues: z.array(personalValueSchema).optional().default([]),
  strengths: z.array(z.string().max(500)).optional().default([]),
  weaknesses: z.array(z.string().max(500)).optional().default([]),
  currentChallenges: z.array(z.string().max(500)).optional().default([]),
  motivationStyle: z.string().max(50).optional().default(''),
  learningStyle: z.string().max(50).optional().default(''),
  communicationStyle: z.string().max(50).optional().default(''),
});

export const updateLifeProfileSchema = z.object({
  identity: identitySchema.optional(),
  dailyRoutine: dailyRoutineSchema.optional(),
  lifeAreas: z.array(lifeAreaSchema).optional(),
  personalValues: z.array(personalValueSchema).optional(),
  strengths: z.array(z.string().max(500)).optional(),
  weaknesses: z.array(z.string().max(500)).optional(),
  currentChallenges: z.array(z.string().max(500)).optional(),
  motivationStyle: z.string().max(50).optional(),
  learningStyle: z.string().max(50).optional(),
  communicationStyle: z.string().max(50).optional(),
});
