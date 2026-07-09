import { useState, useEffect, type FormEvent } from 'react';
import { useAuth } from '../contexts/useAuth';
import { fetchLifeProfile, updateLifeProfile } from '../api/lifeProfile';
import type { LifeProfile } from 'shared-types';

const LIFE_AREA_OPTIONS = [
  'career',
  'health',
  'learning',
  'finance',
  'relationships',
  'spirituality',
  'productivity',
] as const;

function clone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

export default function Profile() {
  const { logout } = useAuth();
  const [profile, setProfile] = useState<LifeProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchLifeProfile()
      .then(setProfile)
      .catch(() => setMessage('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  function handleChange(path: string, value: unknown) {
    if (!profile) return;
    const keys = path.split('.');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const newProfile = clone(profile) as any;
    let obj = newProfile;
    for (let i = 0; i < keys.length - 1; i++) {
      obj = obj[keys[i]];
    }
    obj[keys[keys.length - 1]] = value;
    setProfile(newProfile as LifeProfile);
  }

  function addArrayItem(path: string) {
    if (!profile) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const newProfile = clone(profile) as any;
    newProfile[path] = [...newProfile[path], ''];
    setProfile(newProfile as LifeProfile);
  }

  function updateArrayItem(path: string, index: number, value: string) {
    if (!profile) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const newProfile = clone(profile) as any;
    const updated = [...newProfile[path]];
    updated[index] = value;
    newProfile[path] = updated;
    setProfile(newProfile as LifeProfile);
  }

  function removeArrayItem(path: string, index: number) {
    if (!profile) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const newProfile = clone(profile) as any;
    newProfile[path] = newProfile[path].filter((_: unknown, i: number) => i !== index);
    setProfile(newProfile as LifeProfile);
  }

  function addLifeArea() {
    if (!profile) return;
    const newProfile = clone(profile);
    newProfile.lifeAreas.push({ area: 'career', currentLevel: 5, targetLevel: 5 });
    setProfile(newProfile);
  }

  function updateLifeArea(index: number, field: string, value: unknown) {
    if (!profile) return;
    const newProfile = clone(profile);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (newProfile.lifeAreas[index] as any)[field] = value;
    setProfile(newProfile);
  }

  function removeLifeArea(index: number) {
    if (!profile) return;
    const newProfile = clone(profile);
    newProfile.lifeAreas = newProfile.lifeAreas.filter((_: unknown, i: number) => i !== index);
    setProfile(newProfile);
  }

  function addPersonalValue() {
    if (!profile) return;
    const newProfile = clone(profile);
    const order = newProfile.personalValues.length + 1;
    newProfile.personalValues.push({ name: '', order });
    setProfile(newProfile);
  }

  function updatePersonalValue(index: number, field: string, value: unknown) {
    if (!profile) return;
    const newProfile = clone(profile);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (newProfile.personalValues[index] as any)[field] = value;
    setProfile(newProfile);
  }

  function removePersonalValue(index: number) {
    if (!profile) return;
    const newProfile = clone(profile);
    newProfile.personalValues = newProfile.personalValues
      .filter((_: unknown, i: number) => i !== index)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((v: any, i: number) => ({ ...v, order: i + 1 }));
    setProfile(newProfile);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setMessage('');
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await updateLifeProfile(profile as any);
      setMessage('Profile saved successfully');
    } catch {
      setMessage('Failed to save profile');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">Loading profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">Could not load profile.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Life Profile</h1>
          <div className="flex gap-3">
            <button
              onClick={() => window.history.back()}
              className="rounded-md bg-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-300"
            >
              Back
            </button>
            <button
              onClick={logout}
              className="rounded-md bg-red-100 px-4 py-2 text-sm text-red-700 hover:bg-red-200"
            >
              Sign out
            </button>
          </div>
        </div>

        {message && (
          <div
            className={`mb-4 rounded-md px-4 py-2 text-sm ${
              message.includes('success')
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Identity */}
          <section className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Identity</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">Preferred Name</label>
                <input
                  type="text"
                  value={profile.identity.preferredName}
                  onChange={(e) => handleChange('identity.preferredName', e.target.value)}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Birth Year</label>
                <input
                  type="number"
                  value={profile.identity.birthYear || ''}
                  onChange={(e) => handleChange('identity.birthYear', Number(e.target.value))}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Country</label>
                <input
                  type="text"
                  value={profile.identity.country}
                  onChange={(e) => handleChange('identity.country', e.target.value)}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Time Zone</label>
                <input
                  type="text"
                  value={profile.identity.timeZone}
                  onChange={(e) => handleChange('identity.timeZone', e.target.value)}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Occupation</label>
                <input
                  type="text"
                  value={profile.identity.occupation}
                  onChange={(e) => handleChange('identity.occupation', e.target.value)}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Daily Routine */}
          <section className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Daily Routine</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">Wake Up Time</label>
                <input
                  type="text"
                  placeholder="e.g. 06:30"
                  value={profile.dailyRoutine.wakeUpTime}
                  onChange={(e) => handleChange('dailyRoutine.wakeUpTime', e.target.value)}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Sleep Time</label>
                <input
                  type="text"
                  placeholder="e.g. 22:30"
                  value={profile.dailyRoutine.sleepTime}
                  onChange={(e) => handleChange('dailyRoutine.sleepTime', e.target.value)}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Work Hours (per day)
                </label>
                <input
                  type="number"
                  min="0"
                  max="24"
                  value={profile.dailyRoutine.workHours}
                  onChange={(e) => handleChange('dailyRoutine.workHours', Number(e.target.value))}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Study Hours (per day)
                </label>
                <input
                  type="number"
                  min="0"
                  max="24"
                  value={profile.dailyRoutine.studyHours}
                  onChange={(e) => handleChange('dailyRoutine.studyHours', Number(e.target.value))}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Life Areas */}
          <section className="rounded-lg bg-white p-6 shadow">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Life Areas</h2>
              <button
                type="button"
                onClick={addLifeArea}
                className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
              >
                + Add
              </button>
            </div>
            {profile.lifeAreas.map((area, i) => (
              <div key={i} className="mb-3 flex flex-wrap items-end gap-3 rounded border p-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600">Area</label>
                  <select
                    value={area.area}
                    onChange={(e) => updateLifeArea(i, 'area', e.target.value)}
                    className="mt-1 block rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
                  >
                    {LIFE_AREA_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600">Current (1-10)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={area.currentLevel}
                    onChange={(e) => updateLifeArea(i, 'currentLevel', Number(e.target.value))}
                    className="mt-1 block w-20 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600">Target (1-10)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={area.targetLevel}
                    onChange={(e) => updateLifeArea(i, 'targetLevel', Number(e.target.value))}
                    className="mt-1 block w-20 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeLifeArea(i)}
                  className="rounded-md bg-red-100 px-3 py-2 text-sm text-red-700 hover:bg-red-200"
                >
                  Remove
                </button>
              </div>
            ))}
          </section>

          {/* Personal Values */}
          <section className="rounded-lg bg-white p-6 shadow">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Personal Values</h2>
              <button
                type="button"
                onClick={addPersonalValue}
                className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
              >
                + Add
              </button>
            </div>
            {profile.personalValues.map((pv, i) => (
              <div key={i} className="mb-3 flex items-end gap-3 rounded border p-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600">#</label>
                  <span className="block px-3 py-2 text-sm">{pv.order}</span>
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-medium text-gray-600">Value</label>
                  <input
                    type="text"
                    value={pv.name}
                    onChange={(e) => updatePersonalValue(i, 'name', e.target.value)}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removePersonalValue(i)}
                  className="rounded-md bg-red-100 px-3 py-2 text-sm text-red-700 hover:bg-red-200"
                >
                  Remove
                </button>
              </div>
            ))}
          </section>

          {/* Strengths */}
          <section className="rounded-lg bg-white p-6 shadow">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Strengths</h2>
              <button
                type="button"
                onClick={() => addArrayItem('strengths')}
                className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
              >
                + Add
              </button>
            </div>
            {profile.strengths.map((s, i) => (
              <div key={i} className="mb-2 flex items-center gap-2">
                <input
                  type="text"
                  value={s}
                  onChange={(e) => updateArrayItem('strengths', i, e.target.value)}
                  className="block flex-1 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeArrayItem('strengths', i)}
                  className="text-red-600 hover:text-red-800"
                >
                  ✕
                </button>
              </div>
            ))}
          </section>

          {/* Weaknesses */}
          <section className="rounded-lg bg-white p-6 shadow">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Weaknesses</h2>
              <button
                type="button"
                onClick={() => addArrayItem('weaknesses')}
                className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
              >
                + Add
              </button>
            </div>
            {profile.weaknesses.map((w, i) => (
              <div key={i} className="mb-2 flex items-center gap-2">
                <input
                  type="text"
                  value={w}
                  onChange={(e) => updateArrayItem('weaknesses', i, e.target.value)}
                  className="block flex-1 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeArrayItem('weaknesses', i)}
                  className="text-red-600 hover:text-red-800"
                >
                  ✕
                </button>
              </div>
            ))}
          </section>

          {/* Current Challenges */}
          <section className="rounded-lg bg-white p-6 shadow">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Current Challenges</h2>
              <button
                type="button"
                onClick={() => addArrayItem('currentChallenges')}
                className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
              >
                + Add
              </button>
            </div>
            {profile.currentChallenges.map((c, i) => (
              <div key={i} className="mb-2 flex items-center gap-2">
                <input
                  type="text"
                  value={c}
                  onChange={(e) => updateArrayItem('currentChallenges', i, e.target.value)}
                  className="block flex-1 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeArrayItem('currentChallenges', i)}
                  className="text-red-600 hover:text-red-800"
                >
                  ✕
                </button>
              </div>
            ))}
          </section>

          {/* Motivation Style */}
          <section className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Motivation Style</h2>
            <div className="flex flex-wrap gap-3">
              {['encouragement', 'accountability', 'competition', 'rewards'].map((option) => (
                <label key={option} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="motivationStyle"
                    value={option}
                    checked={profile.motivationStyle === option}
                    onChange={(e) => handleChange('motivationStyle', e.target.value)}
                    className="text-blue-600"
                  />
                  <span className="text-sm capitalize text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Learning Style */}
          <section className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Learning Style</h2>
            <div className="flex flex-wrap gap-3">
              {['visual', 'reading', 'practice', 'video', 'discussion'].map((option) => (
                <label key={option} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="learningStyle"
                    value={option}
                    checked={profile.learningStyle === option}
                    onChange={(e) => handleChange('learningStyle', e.target.value)}
                    className="text-blue-600"
                  />
                  <span className="text-sm capitalize text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Communication Style */}
          <section className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Communication Style</h2>
            <div className="flex flex-wrap gap-3">
              {['direct', 'friendly', 'formal', 'reserved'].map((option) => (
                <label key={option} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="communicationStyle"
                    value={option}
                    checked={profile.communicationStyle === option}
                    onChange={(e) => handleChange('communicationStyle', e.target.value)}
                    className="text-blue-600"
                  />
                  <span className="text-sm capitalize text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Submit */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
