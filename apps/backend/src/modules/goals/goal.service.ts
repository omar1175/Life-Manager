import { Goal, IGoal } from './goal.model';
import { AppError } from '../../utils/AppError';

interface QueryOptions {
  page: number;
  limit: number;
  search?: string;
  category?: string;
  status?: string;
  priority?: string;
  archived?: boolean;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

interface PaginatedResult {
  goals: IGoal[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

function parseTargetDate(dateStr?: string | null): Date | undefined {
  if (!dateStr) return undefined;
  return new Date(dateStr);
}

export async function createGoal(userId: string, data: Record<string, unknown>): Promise<IGoal> {
  const goalData = { ...data };
  if (goalData.targetDate) {
    goalData.targetDate = parseTargetDate(goalData.targetDate as string);
  }
  const goal = await Goal.create({ userId, ...goalData });
  return goal;
}

export async function getGoal(userId: string, goalId: string): Promise<IGoal> {
  const goal = await Goal.findOne({ _id: goalId, userId });
  if (!goal) {
    throw new AppError(404, 'NOT_FOUND', 'Goal not found');
  }
  return goal;
}

export async function updateGoal(
  userId: string,
  goalId: string,
  data: Record<string, unknown>
): Promise<IGoal> {
  const updateData = { ...data };
  if ('targetDate' in updateData) {
    updateData.targetDate = parseTargetDate(updateData.targetDate as string | null);
  }
  const goal = await Goal.findOneAndUpdate(
    { _id: goalId, userId },
    { $set: updateData },
    { new: true, runValidators: true }
  );
  if (!goal) {
    throw new AppError(404, 'NOT_FOUND', 'Goal not found');
  }
  return goal;
}

export async function deleteGoal(userId: string, goalId: string): Promise<void> {
  const goal = await Goal.findOneAndDelete({ _id: goalId, userId });
  if (!goal) {
    throw new AppError(404, 'NOT_FOUND', 'Goal not found');
  }
}

export async function archiveGoal(userId: string, goalId: string): Promise<IGoal> {
  const goal = await Goal.findOneAndUpdate(
    { _id: goalId, userId },
    { $set: { archived: true } },
    { new: true }
  );
  if (!goal) {
    throw new AppError(404, 'NOT_FOUND', 'Goal not found');
  }
  return goal;
}

export async function listGoals(userId: string, options: QueryOptions): Promise<PaginatedResult> {
  const filter: Record<string, unknown> = { userId };

  if (options.search) {
    filter.title = { $regex: options.search, $options: 'i' };
  }
  if (options.category) {
    filter.category = options.category;
  }
  if (options.status) {
    filter.status = options.status;
  }
  if (options.priority) {
    filter.priority = options.priority;
  }
  if (options.archived !== undefined) {
    filter.archived = options.archived;
  } else {
    filter.archived = false;
  }

  const sortDir = options.sortOrder === 'asc' ? 1 : -1;
  const sort: Record<string, 1 | -1> = { [options.sortBy]: sortDir };

  const total = await Goal.countDocuments(filter);
  const goals = await Goal.find(filter)
    .sort(sort)
    .skip((options.page - 1) * options.limit)
    .limit(options.limit);

  return {
    goals,
    pagination: {
      page: options.page,
      limit: options.limit,
      total,
      totalPages: Math.ceil(total / options.limit),
    },
  };
}
