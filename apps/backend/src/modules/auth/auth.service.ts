import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../../utils/AppError';
import { createUser, findUserByEmail, findUserById, toSafeUser } from '../users/user.service';
import type { SafeUser } from '../users/user.service';

const SALT_ROUNDS = 12;

export async function registerUser(
  email: string,
  password: string,
  firstName: string,
  lastName: string
): Promise<{ user: SafeUser; token: string }> {
  const existing = await findUserByEmail(email);
  if (existing) {
    throw new AppError(409, 'EMAIL_TAKEN', 'A user with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await createUser(email, passwordHash, firstName, lastName);
  const token = generateToken(user.id);

  return { user, token };
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ user: SafeUser; token: string }> {
  const user = await findUserByEmail(email);
  if (!user) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  const safe = toSafeUser(user);
  const token = generateToken(safe.id);

  return { user: safe, token };
}

export async function getCurrentUser(userId: string): Promise<SafeUser> {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError(401, 'UNAUTHORIZED', 'User not found');
  }
  return toSafeUser(user);
}

function generateToken(userId: string): string {
  const options: SignOptions = { expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'] };
  return jwt.sign({ userId }, env.JWT_SECRET, options);
}
