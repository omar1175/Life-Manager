import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../contexts/useAuth';
import { apiClient } from 'api-client';
import type { HabitCategory, HabitFrequency } from 'shared-types';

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

export default function HabitFormScreen({ route, navigation }: any) {
  const { id } = route.params || {};
  const isEdit = Boolean(id);
  const { token } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<HabitCategory>('personal');
  const [frequency, setFrequency] = useState<HabitFrequency>('daily');
  const [targetPerWeek, setTargetPerWeek] = useState(0);
  const [reminderTime, setReminderTime] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id || !token) return;
    apiClient
      .getHabit(token, id)
      .then((habit) => {
        setTitle(habit.title);
        setDescription(habit.description || '');
        setCategory(habit.category as HabitCategory);
        setFrequency(habit.frequency as HabitFrequency);
        setTargetPerWeek(habit.targetPerWeek || 0);
        setReminderTime(habit.reminderTime || '');
      })
      .catch(() => Alert.alert('Error', 'Failed to load habit'))
      .finally(() => setLoading(false));
  }, [id, token]);

  async function handleSave() {
    if (!token) return;
    if (!title.trim()) {
      Alert.alert('Validation', 'Title is required');
      return;
    }
    setSaving(true);
    try {
      const data: Record<string, unknown> = {
        title: title.trim(),
        description,
        category,
        frequency,
      };
      if (frequency !== 'daily') {
        data.targetPerWeek = targetPerWeek;
      }
      if (reminderTime) {
        data.reminderTime = reminderTime;
      }
      if (isEdit) {
        await apiClient.updateHabit(token, id, data as any);
      } else {
        await apiClient.createHabit(token, data as any);
      }
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Failed to save habit');
    } finally {
      setSaving(false);
    }
  }

  function SelectRow({ label, value, options, onSelect }: any) {
    return (
      <View style={styles.selectRow}>
        <Text style={styles.label}>{label}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {options.map((opt: string) => (
              <TouchableOpacity
                key={opt}
                style={[styles.chip, value === opt && styles.chipActive]}
                onPress={() => onSelect(opt)}
              >
                <Text style={[styles.chipText, value === opt && styles.chipTextActive]}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancelButton}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{isEdit ? 'Edit Habit' : 'New Habit'}</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving}>
          <Text style={styles.saveButton}>{saving ? 'Saving...' : 'Save'}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Title *</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="What habit do you want to build?"
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={3}
        placeholder="Optional details..."
      />

      <SelectRow label="Category" value={category} options={CATEGORIES} onSelect={setCategory} />
      <SelectRow
        label="Frequency"
        value={frequency}
        options={FREQUENCIES}
        onSelect={setFrequency}
      />

      {frequency !== 'daily' && (
        <>
          <Text style={styles.label}>Target per Week</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={String(targetPerWeek)}
            onChangeText={(v) => setTargetPerWeek(Number(v))}
          />
        </>
      )}

      <Text style={styles.label}>Reminder Time (HH:MM)</Text>
      <TextInput
        style={styles.input}
        value={reminderTime}
        onChangeText={setReminderTime}
        placeholder="e.g. 08:00"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { padding: 16, paddingBottom: 40 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  cancelButton: { color: '#6B7280', fontSize: 16 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  saveButton: { color: '#2563EB', fontSize: 16, fontWeight: '600' },
  label: { fontSize: 13, fontWeight: '500', color: '#6B7280', marginBottom: 4, marginTop: 12 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#111827',
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  selectRow: { marginTop: 12 },
  chip: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  chipActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  chipText: { color: '#374151', fontSize: 13, textTransform: 'capitalize' },
  chipTextActive: { color: '#FFFFFF' },
});
