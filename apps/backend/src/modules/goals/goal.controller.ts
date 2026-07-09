import { Request, Response, NextFunction } from 'express';
import * as goalService from './goal.service';
import { createGoalSchema, updateGoalSchema, goalQuerySchema } from './goal.schemas';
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

export async function createGoalHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = createGoalSchema.parse(req.body);
    const goal = await goalService.createGoal(getUserId(req), data);
    res.status(201).json(goal);
  } catch (err) {
    if (err instanceof ZodError) {
      res.status(422).json({ error: { message: formatZodError(err), code: 'VALIDATION_ERROR' } });
      return;
    }
    next(err);
  }
}

export async function getGoalHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const goal = await goalService.getGoal(getUserId(req), getParamId(req));
    res.status(200).json(goal);
  } catch (err) {
    next(err);
  }
}

export async function updateGoalHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = updateGoalSchema.parse(req.body);
    const goal = await goalService.updateGoal(getUserId(req), getParamId(req), data);
    res.status(200).json(goal);
  } catch (err) {
    if (err instanceof ZodError) {
      res.status(422).json({ error: { message: formatZodError(err), code: 'VALIDATION_ERROR' } });
      return;
    }
    next(err);
  }
}

export async function deleteGoalHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await goalService.deleteGoal(getUserId(req), getParamId(req));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function archiveGoalHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const goal = await goalService.archiveGoal(getUserId(req), getParamId(req));
    res.status(200).json(goal);
  } catch (err) {
    next(err);
  }
}

export async function listGoalsHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const query = goalQuerySchema.parse(req.query);
    const result = await goalService.listGoals(getUserId(req), query);
    res.status(200).json(result);
  } catch (err) {
    if (err instanceof ZodError) {
      res.status(422).json({ error: { message: formatZodError(err), code: 'VALIDATION_ERROR' } });
      return;
    }
    next(err);
  }
}
