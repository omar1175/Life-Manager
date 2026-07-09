import { LifeProfile, ILifeProfile, getDefaultLifeProfile } from './life-profile.model';
import { AppError } from '../../utils/AppError';

export async function getProfile(userId: string): Promise<ILifeProfile> {
  let profile = await LifeProfile.findOne({ userId });
  if (!profile) {
    profile = await LifeProfile.create({ userId, ...getDefaultLifeProfile() });
  }
  return profile;
}

export async function createProfile(
  userId: string,
  data: Partial<ILifeProfile>
): Promise<ILifeProfile> {
  const existing = await LifeProfile.findOne({ userId });
  if (existing) {
    throw new AppError(409, 'PROFILE_EXISTS', 'Life profile already exists');
  }
  const defaults = getDefaultLifeProfile();
  const profile = await LifeProfile.create({ userId, ...defaults, ...data });
  return profile;
}

export async function updateProfile(
  userId: string,
  data: Partial<ILifeProfile>
): Promise<ILifeProfile> {
  const profile = await LifeProfile.findOneAndUpdate(
    { userId },
    { $set: data },
    { new: true, runValidators: true }
  );
  if (!profile) {
    throw new AppError(404, 'PROFILE_NOT_FOUND', 'Life profile not found');
  }
  return profile;
}
