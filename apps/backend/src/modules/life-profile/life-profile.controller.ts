import { Request, Response, NextFunction } from 'express';
import * as lifeProfileService from './life-profile.service';
import { createLifeProfileSchema, updateLifeProfileSchema } from './life-profile.schemas';
import { ZodError } from 'zod';
import { AppError } from '../../utils/AppError';

function formatZodError(err: ZodError): string {
  return err.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
}

function getUserId(req: Request): string {
  if (!req.userId) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  }
  return req.userId;
}

export async function getProfileHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const profile = await lifeProfileService.getProfile(getUserId(req));
    res.status(200).json(profile);
  } catch (err) {
    next(err);
  }
}

export async function createProfileHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = createLifeProfileSchema.parse(req.body);
    const profile = await lifeProfileService.createProfile(getUserId(req), data);
    res.status(201).json(profile);
  } catch (err) {
    if (err instanceof ZodError) {
      res.status(400).json({ error: { message: formatZodError(err), code: 'VALIDATION_ERROR' } });
      return;
    }
    next(err);
  }
}

export async function updateProfileHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = updateLifeProfileSchema.parse(req.body);
    const profile = await lifeProfileService.updateProfile(getUserId(req), data);
    res.status(200).json(profile);
  } catch (err) {
    if (err instanceof ZodError) {
      res.status(400).json({ error: { message: formatZodError(err), code: 'VALIDATION_ERROR' } });
      return;
    }
    next(err);
  }
}
