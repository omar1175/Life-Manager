import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchHabit, removeHabit, archiveHabitAction, completeHabit } from '../api/habits';
import type { Habit } from 'shared-types';

export default function HabitDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [habit, setHabit] = useState<(Habit & { completedToday: boolean }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    fetchHabit(id)
      .then((data) => setHabit(data as unknown as Habit & { completedToday: boolean }))
      .catch(() => setError('Failed to load habit'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleToggleComplete() {
    if (!id || !habit) return;
    const completed = !habit.completedToday;
    try {
      const result = await completeHabit(id, { completed });
      setHabit({
        ...habit,
        completedToday: result.completed,
        currentStreak: result.currentStreak,
        longestStreak: result.longestStreak,
      });
    } catch {
      setError('Failed to update habit');
    }
  }

  async function handleArchive() {
    if (!id) return;
    try {
      const updated = await archiveHabitAction(id);
      const merged = { ...updated, completedToday: false } as unknown as Habit & {
        completedToday: boolean;
      };
      setHabit(merged);
    } catch {
      setError('Failed to archive habit');
    }
  }

  async function handleDelete() {
    if (!id || !window.confirm('Delete this habit permanently?')) return;
    try {
      await removeHabit(id);
      navigate('/habits');
    } catch {
      setError('Failed to delete habit');
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!habit) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">{error || 'Habit not found'}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">{habit.title}</h1>
          <button
            onClick={() => navigate('/habits')}
            className="rounded-md bg-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-300"
          >
            Back
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-md bg-red-100 px-4 py-2 text-sm text-red-800">{error}</div>
        )}

        <div className="space-y-4 rounded-lg bg-white p-6 shadow">
          {habit.description && (
            <div>
              <h3 className="text-sm font-medium text-gray-500">Description</h3>
              <p className="mt-1 text-gray-900">{habit.description}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-4">
            <div>
              <span className="text-sm font-medium text-gray-500">Category</span>
              <p className="text-gray-900 capitalize">{habit.category}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Frequency</span>
              <p className="text-gray-900 capitalize">{habit.frequency}</p>
            </div>
            {habit.targetPerWeek && (
              <div>
                <span className="text-sm font-medium text-gray-500">Target / Week</span>
                <p className="text-gray-900">{habit.targetPerWeek}</p>
              </div>
            )}
            {habit.reminderTime && (
              <div>
                <span className="text-sm font-medium text-gray-500">Reminder</span>
                <p className="text-gray-900">{habit.reminderTime}</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-lg bg-gray-50 p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{habit.currentStreak}</p>
              <p className="text-xs text-gray-500">Current Streak</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">{habit.longestStreak}</p>
              <p className="text-xs text-gray-500">Longest Streak</p>
            </div>
          </div>

          <button
            onClick={handleToggleComplete}
            className={`w-full rounded-md py-3 text-sm font-medium transition ${
              habit.completedToday
                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {habit.completedToday ? '✓ Completed Today' : 'Mark as Complete'}
          </button>

          <div className="flex justify-between pt-2">
            <div className="flex gap-2">
              {!habit.archived && (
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
              onClick={() => navigate(`/habits/${id}/edit`)}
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
