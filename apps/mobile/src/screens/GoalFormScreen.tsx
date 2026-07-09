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
import type { Goal, GoalCategory, GoalPriority, GoalStatus } from 'shared-types';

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
const PRIORITIES: GoalPriority[] = ['low', 'medium', 'high'];
const STATUSES: GoalStatus[] = ['planned', 'active', 'completed', 'paused', 'cancelled'];

export default function GoalFormScreen({ route, navigation }: any) {
  const { id } = route.params || {};
  const isEdit = Boolean(id);
  const { token } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GoalCategory>('personal');
  const [priority, setPriority] = useState<GoalPriority>('medium');
  const [status, setStatus] = useState<GoalStatus>('planned');
  const [targetDate, setTargetDate] = useState('');
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id || !token) return;
    apiClient
      .getGoal(token, id)
      .then((goal) => {
        setTitle(goal.title);
        setDescription(goal.description || '');
        setCategory(goal.category);
        setPriority(goal.priority);
        setStatus(goal.status);
        setTargetDate(goal.targetDate || '');
        setProgress(goal.progress);
      })
      .catch(() => Alert.alert('Error', 'Failed to load goal'))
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
      const data = {
        title: title.trim(),
        description,
        category,
        priority,
        status,
        targetDate: targetDate || undefined,
        progress,
      };
      if (isEdit) {
        await apiClient.updateGoal(token, id, data as any);
      } else {
        await apiClient.createGoal(token, data as any);
      }
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Failed to save goal');
    } finally {
      setSaving(false);
    }
  }

  function SelectRow({ label, value, options, onSelect }: any) {
    return (
      <View style={styles.selectRow}>
        <Text style={styles.label}>{label}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }}>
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
        <Text style={styles.title}>{isEdit ? 'Edit Goal' : 'New Goal'}</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving}>
          <Text style={styles.saveButton}>{saving ? 'Saving...' : 'Save'}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Title *</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="What do you want to achieve?"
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
      <SelectRow label="Priority" value={priority} options={PRIORITIES} onSelect={setPriority} />
      <SelectRow label="Status" value={status} options={STATUSES} onSelect={setStatus} />

      <Text style={styles.label}>Target Date (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        value={targetDate}
        onChangeText={setTargetDate}
        placeholder="e.g. 2026-12-31"
      />

      <Text style={styles.label}>Progress: {progress}%</Text>
      <View style={styles.sliderRow}>
        <Text style={{ fontSize: 12, color: '#9CA3AF' }}>0%</Text>
        <View style={styles.sliderContainer}>
          <View style={[styles.sliderFill, { width: `${progress}%` }]} />
          <View style={[styles.sliderThumb, { left: `${progress}%` }]} />
        </View>
        <Text style={{ fontSize: 12, color: '#9CA3AF' }}>100%</Text>
      </View>
      <View style={styles.sliderButtons}>
        {[0, 25, 50, 75, 100].map((v) => (
          <TouchableOpacity key={v} onPress={() => setProgress(v)}>
            <Text style={[styles.sliderBtn, progress === v && styles.sliderBtnActive]}>{v}%</Text>
          </TouchableOpacity>
        ))}
      </View>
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
  sliderRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  sliderContainer: {
    flex: 1,
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    position: 'relative',
    justifyContent: 'center',
  },
  sliderFill: { height: 6, backgroundColor: '#2563EB', borderRadius: 3 },
  sliderThumb: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#2563EB',
    top: -5,
    marginLeft: -8,
  },
  sliderButtons: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 8 },
  sliderBtn: { padding: 4, color: '#6B7280', fontSize: 13 },
  sliderBtnActive: { color: '#2563EB', fontWeight: '600' },
});
