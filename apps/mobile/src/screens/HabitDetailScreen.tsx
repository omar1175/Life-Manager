import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '../contexts/useAuth';
import { apiClient } from 'api-client';
import type { Habit } from 'shared-types';

export default function HabitDetailScreen({ route, navigation }: any) {
  const { id } = route.params;
  const { token } = useAuth();
  const [habit, setHabit] = useState<(Habit & { completedToday: boolean }) | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    apiClient
      .getHabit(token, id)
      .then((data) => setHabit(data as any))
      .catch(() => Alert.alert('Error', 'Failed to load habit'))
      .finally(() => setLoading(false));
  }, [token, id]);

  async function handleToggleComplete() {
    if (!token || !habit) return;
    const completed = !habit.completedToday;
    try {
      const result = await apiClient.completeHabit(token, id, { completed });
      setHabit({
        ...habit,
        completedToday: result.completed,
        currentStreak: result.currentStreak,
        longestStreak: result.longestStreak,
      });
    } catch {
      Alert.alert('Error', 'Failed to update habit');
    }
  }

  async function handleArchive() {
    if (!token) return;
    try {
      const updated = await apiClient.archiveHabit(token, id);
      setHabit({ ...(updated as any), completedToday: false });
      Alert.alert('Archived', 'Habit has been archived');
    } catch {
      Alert.alert('Error', 'Failed to archive habit');
    }
  }

  async function handleDelete() {
    if (!token) return;
    Alert.alert('Delete Habit', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiClient.deleteHabit(token, id);
            navigation.goBack();
          } catch {
            Alert.alert('Error', 'Failed to delete habit');
          }
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!habit) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: '#6B7280' }}>Habit not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>Back</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>{habit.title}</Text>

      {habit.description ? <Text style={styles.description}>{habit.description}</Text> : null}

      <View style={styles.detailRow}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Category</Text>
          <Text style={styles.detailValue}>{habit.category}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Frequency</Text>
          <Text style={styles.detailValue}>{habit.frequency}</Text>
        </View>
        {habit.targetPerWeek ? (
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Target / Week</Text>
            <Text style={styles.detailValue}>{habit.targetPerWeek}</Text>
          </View>
        ) : null}
        {habit.reminderTime ? (
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Reminder</Text>
            <Text style={styles.detailValue}>{habit.reminderTime}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.streakRow}>
        <View style={styles.streakBox}>
          <Text style={styles.streakNumber}>{habit.currentStreak}</Text>
          <Text style={styles.streakLabel}>Current Streak</Text>
        </View>
        <View style={styles.streakBox}>
          <Text style={styles.streakNumber}>{habit.longestStreak}</Text>
          <Text style={styles.streakLabel}>Longest Streak</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.completeButton, habit.completedToday && styles.completeButtonDone]}
        onPress={handleToggleComplete}
      >
        <Text
          style={[styles.completeButtonText, habit.completedToday && styles.completeButtonTextDone]}
        >
          {habit.completedToday ? '✓ Completed Today' : 'Mark as Complete'}
        </Text>
      </TouchableOpacity>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => navigation.navigate('HabitForm', { id: habit.id })}
        >
          <Text style={styles.editButtonText}>Edit</Text>
        </TouchableOpacity>
        {!habit.archived && (
          <TouchableOpacity style={styles.archiveButton} onPress={handleArchive}>
            <Text style={styles.archiveButtonText}>Archive</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB', padding: 16 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { marginBottom: 16 },
  backButton: { color: '#2563EB', fontSize: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#111827', marginBottom: 8 },
  description: { color: '#6B7280', fontSize: 15, marginBottom: 20, lineHeight: 22 },
  detailRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 20 },
  detailItem: { minWidth: '40%' },
  detailLabel: { fontSize: 12, color: '#9CA3AF', marginBottom: 2 },
  detailValue: { fontSize: 15, color: '#111827', textTransform: 'capitalize' },
  streakRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  streakBox: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  streakNumber: { fontSize: 28, fontWeight: 'bold', color: '#2563EB' },
  streakLabel: { fontSize: 12, color: '#6B7280', marginTop: 4 },
  completeButton: {
    backgroundColor: '#2563EB',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 24,
  },
  completeButtonDone: { backgroundColor: '#D1FAE5' },
  completeButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  completeButtonTextDone: { color: '#065F46' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 'auto', paddingBottom: 20 },
  editButton: {
    flex: 1,
    backgroundColor: '#2563EB',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  editButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  archiveButton: {
    flex: 1,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  archiveButtonText: { color: '#D97706', fontSize: 15, fontWeight: '600' },
  deleteButton: {
    flex: 1,
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  deleteButtonText: { color: '#DC2626', fontSize: 15, fontWeight: '600' },
});
