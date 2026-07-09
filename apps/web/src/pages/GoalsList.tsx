import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchGoals } from '../api/goals';
import type { Goal, GoalCategory, GoalPriority } from 'shared-types';

const STATUS_COLORS: Record<string, string> = {
  planned: 'bg-gray-100 text-gray-700',
  active: 'bg-green-100 text-green-700',
  completed: 'bg-blue-100 text-blue-700',
  paused: 'bg-yellow-100 text-yellow-700',
  cancelled: 'bg-red-100 text-red-700',
};

const PRIORITY_COLORS: Record<string, string> = {
  low: 'bg-gray-100 text-gray-600',
  medium: 'bg-yellow-100 text-yellow-700',
  high: 'bg-red-100 text-red-700',
};

const CATEGORIES: GoalCategory[] = [
  'career',
  'learning',
  'health',
  'finance',
  'relationships',
  'spirituality',
  'productivity',
  'personal',
];
const STATUSES: string[] = ['planned', 'active', 'completed', 'paused', 'cancelled'];
const PRIORITIES: GoalPriority[] = ['low', 'medium', 'high'];

interface Filters {
  search: string;
  category: string;
  status: string;
  priority: string;
  sortBy: string;
  sortOrder: string;
  page: number;
}

export default function GoalsList() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Filters>({
    search: '',
    category: '',
    status: '',
    priority: '',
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
    if (filters.status) params.status = filters.status;
    if (filters.priority) params.priority = filters.priority;

    fetchGoals(params)
      .then((result) => {
        setGoals(result.goals);
        setPagination(result.pagination);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters]);

  function updateFilter(key: keyof Filters, value: string | number) {
    setFilters((prev) => ({ ...prev, [key]: value, page: key === 'page' ? (value as number) : 1 }));
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Goals</h1>
          <Link
            to="/goals/new"
            className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
          >
            + New Goal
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
              value={filters.status}
              onChange={(e) => updateFilter('status', e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={filters.priority}
              onChange={(e) => updateFilter('priority', e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="">All Priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <select
              value={filters.sortBy}
              onChange={(e) => updateFilter('sortBy', e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="createdAt">Created</option>
              <option value="targetDate">Target Date</option>
              <option value="progress">Progress</option>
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

        {/* List */}
        {loading ? (
          <p className="text-center text-gray-500">Loading goals...</p>
        ) : goals.length === 0 ? (
          <div className="rounded-lg bg-white p-12 text-center shadow">
            <p className="text-gray-500">No goals found.</p>
            <Link
              to="/goals/new"
              className="mt-4 inline-block text-sm text-blue-600 hover:underline"
            >
              Create your first goal
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {goals.map((goal) => (
              <Link
                key={goal.id}
                to={`/goals/${goal.id}`}
                className="block rounded-lg bg-white p-4 shadow transition hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{goal.title}</h3>
                    {goal.description && (
                      <p className="mt-1 text-sm text-gray-500 line-clamp-1">{goal.description}</p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600 capitalize">
                        {goal.category}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-medium ${PRIORITY_COLORS[goal.priority]}`}
                      >
                        {goal.priority}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[goal.status]}`}
                      >
                        {goal.status}
                      </span>
                    </div>
                  </div>
                  <div className="ml-4 flex flex-col items-end">
                    <span className="text-sm text-gray-600">{goal.progress}%</span>
                    <div className="mt-1 h-1.5 w-20 rounded-full bg-gray-200">
                      <div
                        className="h-1.5 rounded-full bg-blue-600"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                    {goal.targetDate && (
                      <span className="mt-1 text-xs text-gray-400">{goal.targetDate}</span>
                    )}
                  </div>
                </div>
              </Link>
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
