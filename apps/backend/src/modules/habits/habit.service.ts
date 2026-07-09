import { Habit, IHabit } from './habit.model';
import { HabitLog } from './habit-log.model';
import { AppError } from '../../utils/AppError';

interface QueryOptions {
  page: number;
  limit: number;
  search?: string;
  category?: string;
  frequency?: string;
  archived?: boolean;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

interface PaginatedResult {
  habits: IHabit[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

function todayDate(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function previousDate(dateStr: string): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() - 1);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function previousWeekStart(dateStr: string): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() - 7);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function weekId(dateStr: string): string {
  const d = new Date(dateStr);
  const start = new Date(d);
  start.setDate(d.getDate() - d.getDay());
  const yyyy = start.getFullYear();
  const mm = String(start.getMonth() + 1).padStart(2, '0');
  const dd = String(start.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

async function recalculateStreak(
  habitId: string,
  userId: string,
  frequency: string,
  _targetPerWeek?: number
): Promise<{ currentStreak: number; longestStreak: number }> {
  const logs = await HabitLog.find({ habitId, completed: true }).sort({ date: -1 }).lean();

  if (logs.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const completedDates = new Set(logs.map((l) => l.date));
  const today = todayDate();
  let currentStreak = 0;

  if (frequency === 'daily') {
    let cursor = today;
    while (completedDates.has(cursor)) {
      currentStreak++;
      cursor = previousDate(cursor);
    }
  } else if (frequency === 'weekly') {
    let cursorWeek = weekId(today);
    if (!completedDates.has(cursorWeek) && !completedDates.has(today)) {
      return { currentStreak: 0, longestStreak: 0 };
    }
    while (completedDates.has(cursorWeek) || completedDates.has(today)) {
      currentStreak++;
      cursorWeek = previousWeekStart(cursorWeek);
    }
  } else {
    const sortedDates = [...completedDates].sort().reverse();
    let cursor = today;
    for (const date of sortedDates) {
      if (date <= cursor) {
        currentStreak++;
        cursor = previousDate(date);
      }
    }
  }

  const habit = await Habit.findById(habitId);
  const longestStreak = habit ? Math.max(habit.longestStreak, currentStreak) : currentStreak;

  return { currentStreak, longestStreak };
}

async function checkCompletedToday(habitId: string): Promise<boolean> {
  const today = todayDate();
  const log = await HabitLog.findOne({ habitId, date: today, completed: true });
  return !!log;
}

async function enrichHabit(habit: IHabit): Promise<IHabit & { completedToday: boolean }> {
  const completedToday = await checkCompletedToday(habit._id.toString());
  return { ...habit.toObject(), completedToday } as unknown as IHabit & { completedToday: boolean };
}

export async function createHabit(userId: string, data: Record<string, unknown>): Promise<IHabit> {
  const habit = await Habit.create({ userId, ...data });
  return habit;
}

export async function getHabit(
  userId: string,
  habitId: string
): Promise<IHabit & { completedToday: boolean }> {
  const habit = await Habit.findOne({ _id: habitId, userId });
  if (!habit) {
    throw new AppError(404, 'NOT_FOUND', 'Habit not found');
  }
  return enrichHabit(habit);
}

export async function updateHabit(
  userId: string,
  habitId: string,
  data: Record<string, unknown>
): Promise<IHabit> {
  const habit = await Habit.findOneAndUpdate(
    { _id: habitId, userId },
    { $set: data },
    { new: true, runValidators: true }
  );
  if (!habit) {
    throw new AppError(404, 'NOT_FOUND', 'Habit not found');
  }
  return habit;
}

export async function deleteHabit(userId: string, habitId: string): Promise<void> {
  const habit = await Habit.findOneAndDelete({ _id: habitId, userId });
  if (!habit) {
    throw new AppError(404, 'NOT_FOUND', 'Habit not found');
  }
  await HabitLog.deleteMany({ habitId });
}

export async function archiveHabit(userId: string, habitId: string): Promise<IHabit> {
  const habit = await Habit.findOneAndUpdate(
    { _id: habitId, userId },
    { $set: { archived: true } },
    { new: true }
  );
  if (!habit) {
    throw new AppError(404, 'NOT_FOUND', 'Habit not found');
  }
  return habit;
}

export async function completeHabit(
  userId: string,
  habitId: string,
  date?: string,
  completed: boolean = true
): Promise<{
  habitId: string;
  date: string;
  completed: boolean;
  currentStreak: number;
  longestStreak: number;
}> {
  const habit = await Habit.findOne({ _id: habitId, userId });
  if (!habit) {
    throw new AppError(404, 'NOT_FOUND', 'Habit not found');
  }

  const targetDate = date || todayDate();

  if (completed) {
    await HabitLog.findOneAndUpdate(
      { habitId, date: targetDate },
      {
        $set: {
          userId: habit.userId,
          habitId: habit._id,
          date: targetDate,
          completed: true,
          completedAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );
  } else {
    await HabitLog.findOneAndDelete({ habitId, date: targetDate });
  }

  const { currentStreak, longestStreak } = await recalculateStreak(
    habitId,
    userId,
    habit.frequency,
    habit.targetPerWeek
  );

  await Habit.findByIdAndUpdate(habitId, {
    $set: { currentStreak, longestStreak },
  });

  return {
    habitId,
    date: targetDate,
    completed,
    currentStreak,
    longestStreak,
  };
}

export async function listHabits(userId: string, options: QueryOptions): Promise<PaginatedResult> {
  const filter: Record<string, unknown> = { userId };

  if (options.search) {
    filter.title = { $regex: options.search, $options: 'i' };
  }
  if (options.category) {
    filter.category = options.category;
  }
  if (options.frequency) {
    filter.frequency = options.frequency;
  }
  if (options.archived !== undefined) {
    filter.archived = options.archived;
  } else {
    filter.archived = false;
  }

  const sortDir = options.sortOrder === 'asc' ? 1 : -1;
  const sort: Record<string, 1 | -1> = { [options.sortBy]: sortDir };

  const total = await Habit.countDocuments(filter);
  const habits = await Habit.find(filter)
    .sort(sort)
    .skip((options.page - 1) * options.limit)
    .limit(options.limit);

  const enriched = await Promise.all(habits.map((h) => enrichHabit(h)));

  return {
    habits: enriched,
    pagination: {
      page: options.page,
      limit: options.limit,
      total,
      totalPages: Math.ceil(total / options.limit),
    },
  };
}
