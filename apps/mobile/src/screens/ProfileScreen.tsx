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

export default function ProfileScreen({ navigation }: { navigation: any }) {
  const { token, logout } = useAuth();
  const [profile, setProfile] = useState<LifeProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    apiClient
      .getLifeProfile(token)
      .then(setProfile)
      .catch(() => Alert.alert('Error', 'Failed to load profile'))
      .finally(() => setLoading(false));
  }, [token]);

  function updateField(path: string, value: unknown) {
    if (!profile) return;
    const keys = path.split('.');
    const newProfile = JSON.parse(JSON.stringify(profile)) as any;
    let obj = newProfile;
    for (let i = 0; i < keys.length - 1; i++) {
      obj = obj[keys[i]];
    }
    obj[keys[keys.length - 1]] = value;
    setProfile(newProfile as LifeProfile);
  }

  function addArrayItem(path: string) {
    if (!profile) return;
    const newProfile = JSON.parse(JSON.stringify(profile)) as any;
    newProfile[path] = [...newProfile[path], ''];
    setProfile(newProfile as LifeProfile);
  }

  function updateArrayItem(path: string, index: number, value: string) {
    if (!profile) return;
    const newProfile = JSON.parse(JSON.stringify(profile)) as any;
    const updated = [...newProfile[path]];
    updated[index] = value;
    newProfile[path] = updated;
    setProfile(newProfile as LifeProfile);
  }

  function removeArrayItem(path: string, index: number) {
    if (!profile) return;
    const newProfile = JSON.parse(JSON.stringify(profile)) as any;
    newProfile[path] = newProfile[path].filter((_: unknown, i: number) => i !== index);
    setProfile(newProfile as LifeProfile);
  }

  async function handleSave() {
    if (!profile || !token) return;
    setSaving(true);
    try {
      await apiClient.updateLifeProfile(token, profile as any);
      Alert.alert('Success', 'Profile saved');
    } catch {
      Alert.alert('Error', 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Could not load profile.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Life Profile</Text>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logoutText}>Sign out</Text>
        </TouchableOpacity>
      </View>

      {/* Identity */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Identity</Text>
        <Text style={styles.label}>Preferred Name</Text>
        <TextInput
          style={styles.input}
          value={profile.identity.preferredName}
          onChangeText={(v) => updateField('identity.preferredName', v)}
        />
        <Text style={styles.label}>Birth Year</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={profile.identity.birthYear ? String(profile.identity.birthYear) : ''}
          onChangeText={(v) => updateField('identity.birthYear', Number(v))}
        />
        <Text style={styles.label}>Country</Text>
        <TextInput
          style={styles.input}
          value={profile.identity.country}
          onChangeText={(v) => updateField('identity.country', v)}
        />
        <Text style={styles.label}>Time Zone</Text>
        <TextInput
          style={styles.input}
          value={profile.identity.timeZone}
          onChangeText={(v) => updateField('identity.timeZone', v)}
        />
        <Text style={styles.label}>Occupation</Text>
        <TextInput
          style={styles.input}
          value={profile.identity.occupation}
          onChangeText={(v) => updateField('identity.occupation', v)}
        />
      </View>

      {/* Daily Routine */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Daily Routine</Text>
        <Text style={styles.label}>Wake Up Time</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 06:30"
          value={profile.dailyRoutine.wakeUpTime}
          onChangeText={(v) => updateField('dailyRoutine.wakeUpTime', v)}
        />
        <Text style={styles.label}>Sleep Time</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 22:30"
          value={profile.dailyRoutine.sleepTime}
          onChangeText={(v) => updateField('dailyRoutine.sleepTime', v)}
        />
        <Text style={styles.label}>Work Hours</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={String(profile.dailyRoutine.workHours)}
          onChangeText={(v) => updateField('dailyRoutine.workHours', Number(v))}
        />
        <Text style={styles.label}>Study Hours</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={String(profile.dailyRoutine.studyHours)}
          onChangeText={(v) => updateField('dailyRoutine.studyHours', Number(v))}
        />
      </View>

      {/* Strengths */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Strengths</Text>
          <TouchableOpacity onPress={() => addArrayItem('strengths')}>
            <Text style={styles.addText}>+ Add</Text>
          </TouchableOpacity>
        </View>
        {profile.strengths.map((item, i) => (
          <View key={i} style={styles.arrayRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              value={item}
              onChangeText={(v) => updateArrayItem('strengths', i, v)}
            />
            <TouchableOpacity onPress={() => removeArrayItem('strengths', i)}>
              <Text style={styles.removeText}>X</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Weaknesses */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Weaknesses</Text>
          <TouchableOpacity onPress={() => addArrayItem('weaknesses')}>
            <Text style={styles.addText}>+ Add</Text>
          </TouchableOpacity>
        </View>
        {profile.weaknesses.map((item, i) => (
          <View key={i} style={styles.arrayRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              value={item}
              onChangeText={(v) => updateArrayItem('weaknesses', i, v)}
            />
            <TouchableOpacity onPress={() => removeArrayItem('weaknesses', i)}>
              <Text style={styles.removeText}>X</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Current Challenges */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Current Challenges</Text>
          <TouchableOpacity onPress={() => addArrayItem('currentChallenges')}>
            <Text style={styles.addText}>+ Add</Text>
          </TouchableOpacity>
        </View>
        {profile.currentChallenges.map((item, i) => (
          <View key={i} style={styles.arrayRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              value={item}
              onChangeText={(v) => updateArrayItem('currentChallenges', i, v)}
            />
            <TouchableOpacity onPress={() => removeArrayItem('currentChallenges', i)}>
              <Text style={styles.removeText}>X</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Motivation Style */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Motivation Style</Text>
        {['encouragement', 'accountability', 'competition', 'rewards'].map((opt) => (
          <TouchableOpacity
            key={opt}
            style={styles.radioRow}
            onPress={() => updateField('motivationStyle', opt)}
          >
            <View style={profile.motivationStyle === opt ? styles.radioSelected : styles.radio} />
            <Text style={styles.radioLabel}>{opt}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Learning Style */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Learning Style</Text>
        {['visual', 'reading', 'practice', 'video', 'discussion'].map((opt) => (
          <TouchableOpacity
            key={opt}
            style={styles.radioRow}
            onPress={() => updateField('learningStyle', opt)}
          >
            <View style={profile.learningStyle === opt ? styles.radioSelected : styles.radio} />
            <Text style={styles.radioLabel}>{opt}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Communication Style */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Communication Style</Text>
        {['direct', 'friendly', 'formal', 'reserved'].map((opt) => (
          <TouchableOpacity
            key={opt}
            style={styles.radioRow}
            onPress={() => updateField('communicationStyle', opt)}
          >
            <View
              style={profile.communicationStyle === opt ? styles.radioSelected : styles.radio}
            />
            <Text style={styles.radioLabel}>{opt}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save Profile'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { padding: 16, paddingBottom: 40 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: '#6B7280', fontSize: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  logoutText: { color: '#DC2626', fontSize: 14 },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#111827', marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '500', color: '#6B7280', marginBottom: 4, marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    backgroundColor: '#FFFFFF',
    color: '#111827',
  },
  arrayRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  addText: { color: '#2563EB', fontSize: 14, fontWeight: '600' },
  removeText: { color: '#DC2626', fontSize: 16, fontWeight: '700', marginLeft: 8 },
  radioRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    marginRight: 10,
  },
  radioSelected: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#2563EB',
    backgroundColor: '#2563EB',
    marginRight: 10,
  },
  radioLabel: { fontSize: 15, color: '#374151', textTransform: 'capitalize' },
  saveButton: {
    backgroundColor: '#2563EB',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonDisabled: { opacity: 0.5 },
  saveButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
