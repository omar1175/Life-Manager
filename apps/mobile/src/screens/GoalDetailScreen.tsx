import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '../contexts/useAuth';
import { apiClient } from 'api-client';
import type { Goal } from 'shared-types';

const STATUS_COLORS: Record<string, string> = {
  planned: '#6B7280',
  active: '#16A34A',
  completed: '#2563EB',
  paused: '#D97706',
  cancelled: '#DC2626',
};
const PRIORITY_COLORS: Record<string, string> = {
  low: '#9CA3AF',
  medium: '#D97706',
  high: '#DC2626',
};

export default function GoalDetailScreen({ route, navigation }: any) {
  const { id } = route.params;
  const { token } = useAuth();
  const [goal, setGoal] = useState<Goal | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    apiClient
      .getGoal(token, id)
      .then(setGoal)
      .catch(() => Alert.alert('Error', 'Failed to load goal'))
      .finally(() => setLoading(false));
  }, [token, id]);

  async function handleArchive() {
    if (!token) return;
    try {
      const updated = await apiClient.archiveGoal(token, id);
      setGoal(updated);
      Alert.alert('Archived', 'Goal has been archived');
    } catch {
      Alert.alert('Error', 'Failed to archive goal');
    }
  }

  async function handleDelete() {
    if (!token) return;
    Alert.alert('Delete Goal', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiClient.deleteGoal(token, id);
            navigation.goBack();
          } catch {
            Alert.alert('Error', 'Failed to delete goal');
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

  if (!goal) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: '#6B7280' }}>Goal not found</Text>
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

      <Text style={styles.title}>{goal.title}</Text>

      {goal.description ? <Text style={styles.description}>{goal.description}</Text> : null}

      <View style={styles.detailRow}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Category</Text>
          <Text style={styles.detailValue}>{goal.category}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Priority</Text>
          <View style={[styles.badge, { backgroundColor: PRIORITY_COLORS[goal.priority] }]}>
            <Text style={styles.badgeText}>{goal.priority}</Text>
          </View>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Status</Text>
          <View style={[styles.badge, { backgroundColor: STATUS_COLORS[goal.status] }]}>
            <Text style={styles.badgeText}>{goal.status}</Text>
          </View>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Target Date</Text>
          <Text style={styles.detailValue}>{goal.targetDate || '—'}</Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <Text style={styles.detailLabel}>Progress: {goal.progress}%</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${goal.progress}%` }]} />
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => navigation.navigate('GoalForm', { id: goal.id })}
        >
          <Text style={styles.editButtonText}>Edit</Text>
        </TouchableOpacity>
        {!goal.archived && (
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
  badge: { borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  badgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  progressSection: { marginBottom: 24 },
  progressBar: { height: 8, backgroundColor: '#E5E7EB', borderRadius: 4, marginTop: 4 },
  progressFill: { height: 8, backgroundColor: '#2563EB', borderRadius: 4 },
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
