import { Request, Response, NextFunction } from 'express';
import * as habitService from './habit.service';
import {
  createHabitSchema,
  updateHabitSchema,
  habitQuerySchema,
  completeHabitSchema,
} from './habit.schemas';
import { ZodError } from 'zod';
import { AppError } from '../../utils/AppError';

function getUserId(req: Request): string {
  if (!req.userId) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  }
  return req.userId;
}

function getParamId(req: Request): string {
  const id = req.params.id;
  if (Array.isArray(id)) return id[0];
  return id;
}

function formatZodError(err: ZodError): string {
  return err.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
}

export async function createHabitHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = createHabitSchema.parse(req.body);
    const habit = await habitService.createHabit(getUserId(req), data);
    res.status(201).json(habit);
  } catch (err) {
    if (err instanceof ZodError) {
      res.status(422).json({ error: { message: formatZodError(err), code: 'VALIDATION_ERROR' } });
      return;
    }
    next(err);
  }
}

export async function getHabitHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const habit = await habitService.getHabit(getUserId(req), getParamId(req));
    res.status(200).json(habit);
  } catch (err) {
    next(err);
  }
}

export async function updateHabitHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = updateHabitSchema.parse(req.body);
    const habit = await habitService.updateHabit(getUserId(req), getParamId(req), data);
    res.status(200).json(habit);
  } catch (err) {
    if (err instanceof ZodError) {
      res.status(422).json({ error: { message: formatZodError(err), code: 'VALIDATION_ERROR' } });
      return;
    }
    next(err);
  }
}

export async function deleteHabitHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await habitService.deleteHabit(getUserId(req), getParamId(req));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function archiveHabitHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const habit = await habitService.archiveHabit(getUserId(req), getParamId(req));
    res.status(200).json(habit);
  } catch (err) {
    next(err);
  }
}

export async function completeHabitHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { date, completed } = completeHabitSchema.parse(req.body);
    const result = await habitService.completeHabit(
      getUserId(req),
      getParamId(req),
      date,
      completed
    );
    res.status(200).json(result);
  } catch (err) {
    if (err instanceof ZodError) {
      res.status(422).json({ error: { message: formatZodError(err), code: 'VALIDATION_ERROR' } });
      return;
    }
    next(err);
  }
}

export async function listHabitsHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const query = habitQuerySchema.parse(req.query);
    const result = await habitService.listHabits(getUserId(req), query);
    res.status(200).json(result);
  } catch (err) {
    if (err instanceof ZodError) {
      res.status(422).json({ error: { message: formatZodError(err), code: 'VALIDATION_ERROR' } });
      return;
    }
    next(err);
  }
}
