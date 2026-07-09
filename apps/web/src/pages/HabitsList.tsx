import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchHabits, completeHabit } from '../api/habits';
import type { Habit, HabitCategory, HabitFrequency } from 'shared-types';

const CATEGORIES: HabitCategory[] = [
  'health',
  'learning',
  'career',
  'finance',
  'religion',
  'relationships',
  'mindfulness',
  'productivity',
  'personal',
];
const FREQUENCIES: HabitFrequency[] = ['daily', 'weekly', 'custom'];

interface Filters {
  search: string;
  category: string;
  frequency: string;
  sortBy: string;
  sortOrder: string;
  page: number;
}

export default function HabitsList() {
  const [habits, setHabits] = useState<(Habit & { completedToday: boolean })[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Filters>({
    search: '',
    category: '',
    frequency: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    page: 1,
  });

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string | number | boolean> = {
      page: filters.page,
      limit: 20,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
    };
    if (filters.search) params.search = filters.search;
    if (filters.category) params.category = filters.category;
    if (filters.frequency) params.frequency = filters.frequency;

    fetchHabits(params)
      .then((result) => {
        setHabits(result.habits as unknown as (Habit & { completedToday: boolean })[]);
        setPagination(result.pagination);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters]);

  function updateFilter(key: keyof Filters, value: string | number) {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? (value as number) : 1,
    }));
  }

  async function handleToggleComplete(habit: Habit & { completedToday: boolean }) {
    const completed = !habit.completedToday;
    try {
      await completeHabit(habit.id, { completed });
      setHabits((prev) =>
        prev.map((h) =>
          h.id === habit.id
            ? {
                ...h,
                completedToday: completed,
                currentStreak: completed ? h.currentStreak + 1 : Math.max(0, h.currentStreak - 1),
              }
            : h
        )
      );
    } catch {
      // ignore
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Habits</h1>
          <Link
            to="/habits/new"
            className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
          >
            + New Habit
          </Link>
        </div>

        {/* Filters */}
        <div className="mb-6 rounded-lg bg-white p-4 shadow">
          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="Search by title..."
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
            <select
              value={filters.category}
              onChange={(e) => updateFilter('category', e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={filters.frequency}
              onChange={(e) => updateFilter('frequency', e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="">All Frequencies</option>
              {FREQUENCIES.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
            <select
              value={filters.sortBy}
              onChange={(e) => updateFilter('sortBy', e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="createdAt">Created</option>
              <option value="currentStreak">Streak</option>
              <option value="title">Title</option>
            </select>
            <select
              value={filters.sortOrder}
              onChange={(e) => updateFilter('sortOrder', e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="desc">Newest</option>
              <option value="asc">Oldest</option>
            </select>
          </div>
        </div>

        {/* Statistics Card */}
        {!loading && habits.length > 0 && (
          <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-lg bg-white p-4 text-center shadow">
              <p className="text-2xl font-bold text-blue-600">
                {habits.filter((h) => h.completedToday).length}
              </p>
              <p className="text-xs text-gray-500">Completed Today</p>
            </div>
            <div className="rounded-lg bg-white p-4 text-center shadow">
              <p className="text-2xl font-bold text-green-600">
                {habits.reduce((max, h) => Math.max(max, h.currentStreak), 0)}
              </p>
              <p className="text-xs text-gray-500">Best Current Streak</p>
            </div>
            <div className="rounded-lg bg-white p-4 text-center shadow">
              <p className="text-2xl font-bold text-purple-600">
                {habits.reduce((max, h) => Math.max(max, h.longestStreak), 0)}
              </p>
              <p className="text-xs text-gray-500">Best All-Time Streak</p>
            </div>
            <div className="rounded-lg bg-white p-4 text-center shadow">
              <p className="text-2xl font-bold text-gray-700">{habits.length}</p>
              <p className="text-xs text-gray-500">Active Habits</p>
            </div>
          </div>
        )}

        {/* List */}
        {loading ? (
          <p className="text-center text-gray-500">Loading habits...</p>
        ) : habits.length === 0 ? (
          <div className="rounded-lg bg-white p-12 text-center shadow">
            <p className="text-gray-500">No habits found.</p>
            <Link
              to="/habits/new"
              className="mt-4 inline-block text-sm text-blue-600 hover:underline"
            >
              Create your first habit
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {habits.map((habit) => (
              <div
                key={habit.id}
                className="flex items-center gap-4 rounded-lg bg-white p-4 shadow transition hover:shadow-md"
              >
                <button
                  onClick={() => handleToggleComplete(habit)}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition ${
                    habit.completedToday
                      ? 'border-green-500 bg-green-500 text-white'
                      : 'border-gray-300 hover:border-green-400'
                  }`}
                >
                  {habit.completedToday && (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </button>
                <Link to={`/habits/${habit.id}`} className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">{habit.title}</h3>
                  <div className="mt-1 flex flex-wrap gap-2">
                    <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600 capitalize">
                      {habit.category}
                    </span>
                    <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                      {habit.frequency}
                    </span>
                    <span className="text-xs text-gray-400">
                      Streak: {habit.currentStreak} day{habit.currentStreak !== 1 ? 's' : ''}
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-2">
            <button
              disabled={filters.page <= 1}
              onClick={() => updateFilter('page', filters.page - 1)}
              className="rounded-md bg-white px-3 py-2 text-sm shadow hover:bg-gray-50 disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm text-gray-600">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              disabled={filters.page >= pagination.totalPages}
              onClick={() => updateFilter('page', filters.page + 1)}
              className="rounded-md bg-white px-3 py-2 text-sm shadow hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
