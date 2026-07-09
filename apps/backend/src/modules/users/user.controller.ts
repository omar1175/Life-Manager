import { Request, Response, NextFunction } from 'express';
import { updateUser, findUserById, SafeUser } from './user.service';
import { AppError } from '../../utils/AppError';

export async function getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await findUserById(req.userId!);
    if (!user) {
      throw new AppError(404, 'NOT_FOUND', 'User not found');
    }
    const safeUser: SafeUser = {
      id: user._id.toString(),
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
    res.status(200).json(safeUser);
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { firstName, lastName } = req.body;
    const updated = await updateUser(req.userId!, { firstName, lastName });
    if (!updated) {
      throw new AppError(404, 'NOT_FOUND', 'User not found');
    }
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
}
