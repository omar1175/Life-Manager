import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../contexts/useAuth';
import { apiClient } from 'api-client';
import type { Goal, PaginatedGoals } from 'shared-types';

const CATEGORIES = [
  'career',
  'learning',
  'health',
  'finance',
  'relationships',
  'spirituality',
  'productivity',
  'personal',
];
const STATUSES = ['planned', 'active', 'completed', 'paused', 'cancelled'];
const PRIORITIES = ['low', 'medium', 'high'];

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

export default function GoalsListScreen() {
  const { token } = useAuth();
  const navigation = useNavigation<any>();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 0, total: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');

  const loadGoals = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const params: Record<string, string | number | boolean> = {
        page,
        limit: 20,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      };
      if (search) params.search = search;
      if (category) params.category = category;
      if (status) params.status = status;
      if (priority) params.priority = priority;
      const result: PaginatedGoals = await apiClient.getGoals(token, params);
      setGoals(result.goals);
      setPagination(result.pagination);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [token, page, search, category, status, priority]);

  useFocusEffect(
    useCallback(() => {
      loadGoals();
    }, [loadGoals])
  );

  function FilterSelect({ label, value, options, onSelect }: any) {
    const [open, setOpen] = useState(false);
    return (
      <View>
        <TouchableOpacity style={styles.filterButton} onPress={() => setOpen(!open)}>
          <Text style={styles.filterButtonText}>{value || label}</Text>
        </TouchableOpacity>
        {open && (
          <View style={styles.filterDropdown}>
            <TouchableOpacity
              onPress={() => {
                onSelect('');
                setOpen(false);
              }}
            >
              <Text style={styles.filterOption}>All</Text>
            </TouchableOpacity>
            {options.map((opt: string) => (
              <TouchableOpacity
                key={opt}
                onPress={() => {
                  onSelect(opt);
                  setOpen(false);
                }}
              >
                <Text style={styles.filterOption}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    );
  }

  function renderGoal({ item }: { item: Goal }) {
    return (
      <TouchableOpacity
        style={styles.goalCard}
        onPress={() => navigation.navigate('GoalDetail', { id: item.id })}
      >
        <View style={styles.goalHeader}>
          <Text style={styles.goalTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            <View style={[styles.badge, { backgroundColor: PRIORITY_COLORS[item.priority] }]}>
              <Text style={styles.badgeText}>{item.priority}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: STATUS_COLORS[item.status] }]}>
              <Text style={styles.badgeText}>{item.status}</Text>
            </View>
          </View>
        </View>
        <View style={styles.progressRow}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${item.progress}%` }]} />
          </View>
          <Text style={styles.progressText}>{item.progress}%</Text>
        </View>
        <Text style={styles.goalMeta}>
          {item.category}
          {item.targetDate ? ` · ${item.targetDate}` : ''}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Goals</Text>
        <TouchableOpacity onPress={() => navigation.navigate('GoalForm', {})}>
          <Text style={styles.addButton}>+ New</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Search by title..."
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.filterRow}>
        <FilterSelect
          label="Category"
          value={category}
          options={CATEGORIES}
          onSelect={setCategory}
        />
        <FilterSelect label="Status" value={status} options={STATUSES} onSelect={setStatus} />
        <FilterSelect
          label="Priority"
          value={priority}
          options={PRIORITIES}
          onSelect={setPriority}
        />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2563EB" style={{ marginTop: 40 }} />
      ) : goals.length === 0 ? (
        <View style={{ alignItems: 'center', marginTop: 60 }}>
          <Text style={{ color: '#6B7280' }}>No goals found.</Text>
        </View>
      ) : (
        <FlatList
          data={goals}
          keyExtractor={(item) => item.id}
          renderItem={renderGoal}
          contentContainerStyle={{ paddingBottom: 20 }}
          onRefresh={loadGoals}
          refreshing={loading}
        />
      )}

      {pagination.totalPages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity disabled={page <= 1} onPress={() => setPage((p) => Math.max(1, p - 1))}>
            <Text style={[styles.pageButton, page <= 1 && { opacity: 0.3 }]}>Prev</Text>
          </TouchableOpacity>
          <Text style={styles.pageInfo}>
            {page} / {pagination.totalPages}
          </Text>
          <TouchableOpacity
            disabled={page >= pagination.totalPages}
            onPress={() => setPage((p) => p + 1)}
          >
            <Text style={[styles.pageButton, page >= pagination.totalPages && { opacity: 0.3 }]}>
              Next
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB', padding: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  addButton: { color: '#2563EB', fontSize: 16, fontWeight: '600' },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 12,
  },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  filterButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterButtonText: { color: '#374151', fontSize: 13, textTransform: 'capitalize' },
  filterDropdown: {
    position: 'absolute',
    top: 36,
    left: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 100,
    minWidth: 120,
  },
  filterOption: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    color: '#374151',
    fontSize: 14,
    textTransform: 'capitalize',
  },
  goalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  goalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  goalTitle: { fontSize: 16, fontWeight: '600', color: '#111827', flex: 1, marginRight: 8 },
  badge: { borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '600', textTransform: 'capitalize' },
  progressRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 8 },
  progressBar: { flex: 1, height: 6, backgroundColor: '#E5E7EB', borderRadius: 3 },
  progressFill: { height: 6, backgroundColor: '#2563EB', borderRadius: 3 },
  progressText: { color: '#6B7280', fontSize: 12 },
  goalMeta: { color: '#9CA3AF', fontSize: 12, marginTop: 4 },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 12,
  },
  pageButton: { color: '#2563EB', fontSize: 14, fontWeight: '600' },
  pageInfo: { color: '#6B7280', fontSize: 14 },
});
