import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import {
  getProfileHandler,
  createProfileHandler,
  updateProfileHandler,
} from './life-profile.controller';

const router = Router();

router.use(authenticate);

router.get('/', getProfileHandler);
router.post('/', createProfileHandler);
router.patch('/', updateProfileHandler);

export default router;
