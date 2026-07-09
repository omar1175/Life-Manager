export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export type GoalCategory =
  | "career"
  | "learning"
  | "health"
  | "finance"
  | "relationships"
  | "spirituality"
  | "productivity"
  | "personal";
export type GoalPriority = "low" | "medium" | "high";
export type GoalStatus =
  "planned" | "active" | "completed" | "paused" | "cancelled";

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description?: string;
  category: GoalCategory;
  priority: GoalPriority;
  status: GoalStatus;
  targetDate?: string;
  progress: number;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedGoals {
  goals: Goal[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export type HabitCategory =
  | "health"
  | "learning"
  | "career"
  | "finance"
  | "religion"
  | "relationships"
  | "mindfulness"
  | "productivity"
  | "personal";
export type HabitFrequency = "daily" | "weekly" | "custom";

export interface Habit {
  id: string;
  userId: string;
  title: string;
  description?: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  targetPerWeek?: number;
  reminderTime?: string;
  currentStreak: number;
  longestStreak: number;
  completedToday: boolean;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HabitLog {
  id: string;
  userId: string;
  habitId: string;
  date: string;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface PaginatedHabits {
  habits: Habit[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface HabitCompletionResponse {
  habitId: string;
  date: string;
  completed: boolean;
  currentStreak: number;
  longestStreak: number;
}

export interface JournalEntry {
  id: string;
  userId: string;
  date: string;
  morning?: {
    intentions: string;
    topPriorities: string[];
    energyLevel: number;
  };
  evening?: {
    reflection: string;
    mood: number;
    energyLevel: number;
    notes: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface AIConversation {
  id: string;
  userId: string;
  role: "user" | "assistant";
  content: string;
  contextSnapshot?: Record<string, unknown>;
  createdAt: string;
}

export interface DailyReview {
  id: string;
  userId: string;
  date: string;
  whatWentWell: string;
  whatNeedsImprovement: string;
  tomorrowPriorities: string[];
  overallScore: number;
  motivation: string;
  generatedAt: string;
}

export interface LifeArea {
  area:
    | "career"
    | "health"
    | "learning"
    | "finance"
    | "relationships"
    | "spirituality"
    | "productivity";
  currentLevel: number;
  targetLevel: number;
}

export interface PersonalValue {
  name: string;
  order: number;
}

export interface LifeProfile {
  id: string;
  userId: string;
  identity: {
    preferredName: string;
    birthYear: number;
    country: string;
    timeZone: string;
    occupation: string;
  };
  dailyRoutine: {
    wakeUpTime: string;
    sleepTime: string;
    workHours: number;
    studyHours: number;
  };
  lifeAreas: LifeArea[];
  personalValues: PersonalValue[];
  strengths: string[];
  weaknesses: string[];
  currentChallenges: string[];
  motivationStyle: string;
  learningStyle: string;
  communicationStyle: string;
  createdAt: string;
  updatedAt: string;
}
