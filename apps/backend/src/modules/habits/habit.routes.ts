import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import {
  createHabitHandler,
  getHabitHandler,
  updateHabitHandler,
  deleteHabitHandler,
  archiveHabitHandler,
  completeHabitHandler,
  listHabitsHandler,
} from './habit.controller';

const router = Router();

router.use(authenticate);

router.get('/', listHabitsHandler);
router.post('/', createHabitHandler);
router.get('/:id', getHabitHandler);
router.patch('/:id', updateHabitHandler);
router.delete('/:id', deleteHabitHandler);
router.post('/:id/archive', archiveHabitHandler);
router.post('/:id/complete', completeHabitHandler);

export default router;
