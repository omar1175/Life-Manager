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
import type { Habit, PaginatedHabits } from 'shared-types';

const CATEGORIES = [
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
const FREQUENCIES = ['daily', 'weekly', 'custom'];

export default function HabitsListScreen() {
  const { token } = useAuth();
  const navigation = useNavigation<any>();
  const [habits, setHabits] = useState<(Habit & { completedToday: boolean })[]>([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 0, total: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [frequency, setFrequency] = useState('');

  const loadHabits = useCallback(async () => {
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
      if (frequency) params.frequency = frequency;
      const result: PaginatedHabits = await apiClient.getHabits(token, params);
      setHabits(result.habits as any);
      setPagination(result.pagination);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [token, page, search, category, frequency]);

  useFocusEffect(
    useCallback(() => {
      loadHabits();
    }, [loadHabits])
  );

  async function handleToggleComplete(habit: any) {
    if (!token) return;
    const completed = !habit.completedToday;
    try {
      await apiClient.completeHabit(token, habit.id, { completed });
      setHabits((prev) =>
        prev.map((h) =>
          h.id === habit.id
            ? {
                ...h,
                completedToday: completed,
                currentStreak: completed ? h.currentStreak + 1 : Math.max(0, h.currentStreak - 1),
              }
            : h
        )
      );
    } catch {
      // ignore
    }
  }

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

  function renderHabit({ item }: { item: any }) {
    return (
      <TouchableOpacity
        style={styles.habitCard}
        onPress={() => navigation.navigate('HabitDetail', { id: item.id })}
      >
        <View style={styles.habitRow}>
          <TouchableOpacity
            style={[styles.checkbox, item.completedToday && styles.checkboxDone]}
            onPress={() => handleToggleComplete(item)}
          >
            {item.completedToday && <Text style={styles.checkmark}>✓</Text>}
          </TouchableOpacity>
          <View style={styles.habitInfo}>
            <Text style={styles.habitTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <View style={{ flexDirection: 'row', gap: 4, marginTop: 2 }}>
              <Text style={styles.habitMeta}>{item.category}</Text>
              <Text style={styles.habitMeta}>· {item.frequency}</Text>
            </View>
          </View>
          <View style={styles.streakBadge}>
            <Text style={styles.streakNumber}>{item.currentStreak}</Text>
            <Text style={styles.streakLabel}>day{item.currentStreak !== 1 ? 's' : ''}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Habits</Text>
        <TouchableOpacity onPress={() => navigation.navigate('HabitForm', {})}>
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
        <FilterSelect
          label="Frequency"
          value={frequency}
          options={FREQUENCIES}
          onSelect={setFrequency}
        />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2563EB" style={{ marginTop: 40 }} />
      ) : habits.length === 0 ? (
        <View style={{ alignItems: 'center', marginTop: 60 }}>
          <Text style={{ color: '#6B7280' }}>No habits found.</Text>
        </View>
      ) : (
        <FlatList
          data={habits}
          keyExtractor={(item) => item.id}
          renderItem={renderHabit}
          contentContainerStyle={{ paddingBottom: 20 }}
          onRefresh={loadHabits}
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
  habitCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  habitRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: { backgroundColor: '#16A34A', borderColor: '#16A34A' },
  checkmark: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  habitInfo: { flex: 1 },
  habitTitle: { fontSize: 16, fontWeight: '600', color: '#111827' },
  habitMeta: { fontSize: 12, color: '#9CA3AF', textTransform: 'capitalize' },
  streakBadge: { alignItems: 'center' },
  streakNumber: { fontSize: 18, fontWeight: 'bold', color: '#2563EB' },
  streakLabel: { fontSize: 10, color: '#9CA3AF' },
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
