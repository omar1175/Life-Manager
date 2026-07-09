import { useState, useEffect, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchHabit, createHabit, editHabit } from '../api/habits';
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

interface FormData {
  title: string;
  description: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  targetPerWeek: number;
  reminderTime: string;
}

const emptyForm: FormData = {
  title: '',
  description: '',
  category: 'personal',
  frequency: 'daily',
  targetPerWeek: 0,
  reminderTime: '',
};

export default function HabitForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState<FormData>(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    fetchHabit(id)
      .then((habit) => {
        setForm({
          title: habit.title,
          description: habit.description || '',
          category: habit.category as HabitCategory,
          frequency: habit.frequency as HabitFrequency,
          targetPerWeek: habit.targetPerWeek || 0,
          reminderTime: habit.reminderTime || '',
        });
      })
      .catch(() => setError('Failed to load habit'))
      .finally(() => setLoading(false));
  }, [id]);

  function handleChange(field: keyof FormData, value: string | number) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const data: Record<string, unknown> = {
        title: form.title,
        description: form.description || undefined,
        category: form.category,
        frequency: form.frequency,
      };
      if (form.frequency !== 'daily') {
        data.targetPerWeek = form.targetPerWeek;
      }
      if (form.reminderTime) {
        data.reminderTime = form.reminderTime;
      }
      if (isEdit) {
        await editHabit(id!, data as unknown as Partial<Habit>);
      } else {
        await createHabit(data as unknown as Partial<Habit>);
      }
      navigate('/habits');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save habit');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">
          {isEdit ? 'Edit Habit' : 'Create Habit'}
        </h1>

        {error && (
          <div className="mb-4 rounded-md bg-red-100 px-4 py-2 text-sm text-red-800">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 rounded-lg bg-white p-6 shadow">
          <div>
            <label className="block text-sm font-medium text-gray-700">Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Category *</label>
              <select
                value={form.category}
                onChange={(e) => handleChange('category', e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Frequency *</label>
              <select
                value={form.frequency}
                onChange={(e) => handleChange('frequency', e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
              >
                {FREQUENCIES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            {form.frequency !== 'daily' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Target per Week</label>
                <input
                  type="number"
                  min="1"
                  max="7"
                  value={form.targetPerWeek || ''}
                  onChange={(e) => handleChange('targetPerWeek', Number(e.target.value))}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700">Reminder Time</label>
              <input
                type="text"
                placeholder="HH:MM"
                value={form.reminderTime}
                onChange={(e) => handleChange('reminderTime', e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/habits')}
              className="rounded-md bg-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : isEdit ? 'Update Habit' : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
