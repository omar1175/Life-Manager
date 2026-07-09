import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchGoal, removeGoal, archiveGoalAction } from '../api/goals';
import type { Goal } from 'shared-types';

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

export default function GoalDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [goal, setGoal] = useState<Goal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    fetchGoal(id)
      .then(setGoal)
      .catch(() => setError('Failed to load goal'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleArchive() {
    if (!id) return;
    try {
      const updated = await archiveGoalAction(id);
      setGoal(updated);
    } catch {
      setError('Failed to archive goal');
    }
  }

  async function handleDelete() {
    if (!id || !window.confirm('Delete this goal permanently?')) return;
    try {
      await removeGoal(id);
      navigate('/goals');
    } catch {
      setError('Failed to delete goal');
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!goal) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">{error || 'Goal not found'}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">{goal.title}</h1>
          <button
            onClick={() => navigate('/goals')}
            className="rounded-md bg-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-300"
          >
            Back
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-md bg-red-100 px-4 py-2 text-sm text-red-800">{error}</div>
        )}

        <div className="space-y-4 rounded-lg bg-white p-6 shadow">
          {goal.description && (
            <div>
              <h3 className="text-sm font-medium text-gray-500">Description</h3>
              <p className="mt-1 text-gray-900">{goal.description}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-4">
            <div>
              <span className="text-sm font-medium text-gray-500">Category</span>
              <p className="text-gray-900 capitalize">{goal.category}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Priority</span>
              <p>
                <span
                  className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${PRIORITY_COLORS[goal.priority]}`}
                >
                  {goal.priority}
                </span>
              </p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Status</span>
              <p>
                <span
                  className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[goal.status]}`}
                >
                  {goal.status}
                </span>
              </p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Target Date</span>
              <p className="text-gray-900">{goal.targetDate || '—'}</p>
            </div>
          </div>

          <div>
            <span className="text-sm font-medium text-gray-500">Progress</span>
            <div className="mt-1 flex items-center gap-2">
              <div className="h-2 flex-1 rounded-full bg-gray-200">
                <div
                  className="h-2 rounded-full bg-blue-600"
                  style={{ width: `${goal.progress}%` }}
                />
              </div>
              <span className="text-sm text-gray-600">{goal.progress}%</span>
            </div>
          </div>

          <div className="flex justify-between pt-4">
            <div className="flex gap-2">
              {!goal.archived && (
                <button
                  onClick={handleArchive}
                  className="rounded-md bg-yellow-100 px-4 py-2 text-sm text-yellow-700 hover:bg-yellow-200"
                >
                  Archive
                </button>
              )}
              <button
                onClick={handleDelete}
                className="rounded-md bg-red-100 px-4 py-2 text-sm text-red-700 hover:bg-red-200"
              >
                Delete
              </button>
            </div>
            <button
              onClick={() => navigate(`/goals/${id}/edit`)}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
            >
              Edit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
