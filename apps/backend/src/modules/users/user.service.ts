import { User, IUser } from './user.model';

export interface SafeUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: Date;
  updatedAt: Date;
}

function toSafeUser(user: IUser): SafeUser {
  return {
    id: user._id.toString(),
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function findUserById(id: string): Promise<IUser | null> {
  return User.findById(id);
}

export async function findUserByEmail(email: string): Promise<IUser | null> {
  return User.findOne({ email: email.toLowerCase() });
}

export async function createUser(
  email: string,
  passwordHash: string,
  firstName: string,
  lastName: string
): Promise<SafeUser> {
  const user = await User.create({
    email: email.toLowerCase(),
    passwordHash,
    firstName,
    lastName,
  });
  return toSafeUser(user);
}

export async function updateUser(
  id: string,
  data: Partial<Pick<IUser, 'firstName' | 'lastName'>>
): Promise<SafeUser | null> {
  const user = await User.findByIdAndUpdate(id, { $set: data }, { new: true });
  if (!user) return null;
  return toSafeUser(user);
}

export { toSafeUser };
