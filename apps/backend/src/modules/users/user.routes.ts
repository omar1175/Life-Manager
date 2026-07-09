import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate';
import { getProfile, updateProfile } from './user.controller';
import { updateProfileSchema } from '../auth/auth.schemas';

const router = Router();

router.get('/profile', authenticate, getProfile);
router.patch('/profile', authenticate, validate(updateProfileSchema), updateProfile);

export default router;
