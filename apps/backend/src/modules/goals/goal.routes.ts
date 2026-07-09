import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import {
  createGoalHandler,
  getGoalHandler,
  updateGoalHandler,
  deleteGoalHandler,
  archiveGoalHandler,
  listGoalsHandler,
} from './goal.controller';

const router = Router();

router.use(authenticate);

router.get('/', listGoalsHandler);
router.post('/', createGoalHandler);
router.get('/:id', getGoalHandler);
router.patch('/:id', updateGoalHandler);
router.delete('/:id', deleteGoalHandler);
router.post('/:id/archive', archiveGoalHandler);

export default router;
