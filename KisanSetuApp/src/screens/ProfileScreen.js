import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, ActivityIndicator, Alert,
} from 'react-native';
import { Colors, Shadows } from '../theme';
import { useAuth } from '../AuthContext';
import { apiGetProfile, apiSaveProfile, apiGetLocations } from '../api';

const CATEGORIES = [
  'Marginal Farmer',
  'Small Farmer',
  'Semi-Medium Farmer',
  'Medium Farmer',
  'Large Farmer',
];

export default function ProfileScreen() {
  const { token, phone, signOut } = useAuth();

  const [profile,   setProfile]  = useState(null);
  const [loading,   setLoading]  = useState(true);
  const [saving,    setSaving]   = useState(false);
  const [edit,      setEdit]     = useState(false);

  // edit fields
  const [state,     setState]    = useState('');
  const [district,  setDistrict] = useState('');
  const [landAcres, setLandAcres]= useState('');
  const [category,  setCategory] = useState('Small Farmer');
  const [mainCrop,  setMainCrop] = useState('');

  const [states,    setStates]   = useState([]);
  const [districts, setDistricts]= useState([]);
  const [locationMap, setLocMap] = useState({});

  async function load() {
    try {
      const d = await apiGetProfile(token);
      if (d.success) {
        const p = d.profile;
        setProfile(p);
        setState(p.state || '');
        setDistrict(p.district || '');
        setLandAcres(p.land_acres ? String(p.land_acres) : '');
        setCategory(p.category || 'Small Farmer');
        setMainCrop(p.main_crop || '');
      }
    } catch (_) {}
    setLoading(false);
  }

  async function loadLocations() {
    try {
      const d = await apiGetLocations();
      setLocMap(d.locationMap || {});
      setStates(Object.keys(d.locationMap || {}).sort());
    } catch (_) {}
  }

  useEffect(() => { load(); loadLocations(); }, []);

  function onPickState(val) {
    setState(val);
    setDistrict('');
    setDistricts((locationMap[val] || []).sort());
  }

  async function handleSave() {
    setSaving(true);
    try {
      const d = await apiSaveProfile(token, {
        state, district,
        land_acres: parseFloat(landAcres) || 0,
        category, main_crop: mainCrop,
      });
      if (d.success) {
        Alert.alert('Saved', 'Profile updated successfully');
        setEdit(false);
        load();
      } else {
        Alert.alert('Error', d.message || 'Save failed');
      }
    } catch (_) { Alert.alert('Network Error', 'Could not reach server'); }
    setSaving(false);
  }

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={Colors.green} /></View>;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>

      {/* Avatar + name */}
      <View style={styles.avatarSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(profile?.name || 'F').slice(0, 2).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{profile?.name || 'Farmer'}</Text>
        <Text style={styles.phone}>📱 {phone}</Text>
      </View>

      {/* Info cards */}
      {!edit ? (
        <>
          <InfoCard icon="📍" label="Location"   value={[profile?.district, profile?.state].filter(Boolean).join(', ') || 'Not set'} />
          <InfoCard icon="🌾" label="Land Size"  value={profile?.land_acres > 0 ? `${profile.land_acres} acres` : 'Not set'} />
          <InfoCard icon="👤" label="Category"   value={profile?.category || 'Not set'} />
          <InfoCard icon="🌱" label="Main Crop"  value={profile?.main_crop || 'Not set'} />

          <TouchableOpacity style={styles.editBtn} onPress={() => setEdit(true)}>
            <Text style={styles.editBtnText}>Edit Profile</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={styles.sectionTitle}>Edit Profile</Text>

          <Text style={styles.label}>State</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
            {states.map(s => (
              <TouchableOpacity key={s} style={[styles.chip, state === s && styles.chipActive]} onPress={() => onPickState(s)}>
                <Text style={[styles.chipText, state === s && styles.chipTextActive]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {state !== '' && (
            <>
              <Text style={styles.label}>District</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                {districts.map(d => (
                  <TouchableOpacity key={d} style={[styles.chip, district === d && styles.chipActive]} onPress={() => setDistrict(d)}>
                    <Text style={[styles.chipText, district === d && styles.chipTextActive]}>{d}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>
          )}

          <Field label="Land Size (acres)" value={landAcres} onChangeText={setLandAcres}
            placeholder="e.g. 2.5" keyboardType="decimal-pad" />

          <Text style={styles.label}>Farmer Category</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map(cat => (
              <TouchableOpacity key={cat} style={[styles.categoryChip, category === cat && styles.categoryChipActive]} onPress={() => setCategory(cat)}>
                <Text style={[styles.categoryChipText, category === cat && styles.categoryChipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Field label="Primary Crop" value={mainCrop} onChangeText={setMainCrop} placeholder="e.g. Wheat" />

          <View style={styles.editActions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setEdit(false)}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save</Text>}
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Sign out */}
      <TouchableOpacity style={styles.signOutBtn} onPress={signOut}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function InfoCard({ icon, label, value }) {
  return (
    <View style={styles.infoCard}>
      <Text style={styles.infoIcon}>{icon}</Text>
      <View>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

function Field({ label, ...props }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor={Colors.textMuted} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: 16, paddingBottom: 50 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.bg },

  avatarSection: { alignItems: 'center', paddingVertical: 24 },
  avatar:        { width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.green, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  avatarText:    { fontSize: 26, fontWeight: '700', color: '#fff' },
  name:          { fontSize: 20, fontWeight: '700', color: Colors.text },
  phone:         { fontSize: 13, color: Colors.textMuted, marginTop: 4 },

  infoCard:  { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: 12, padding: 14, marginBottom: 10, gap: 12, ...Shadows.card },
  infoIcon:  { fontSize: 22 },
  infoLabel: { fontSize: 11, color: Colors.textMuted, fontWeight: '600', textTransform: 'uppercase', marginBottom: 2 },
  infoValue: { fontSize: 15, fontWeight: '600', color: Colors.text },

  editBtn:     { backgroundColor: Colors.green, borderRadius: 999, paddingVertical: 13, alignItems: 'center', marginTop: 8, marginBottom: 20 },
  editBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 14 },
  label:        { fontSize: 13, fontWeight: '600', color: Colors.textMuted, marginBottom: 6 },
  field:        { marginBottom: 14 },
  input:        { borderWidth: 1, borderColor: Colors.border, borderRadius: 8, padding: 11, fontSize: 14, color: Colors.text, backgroundColor: Colors.surface },

  chipScroll:  { marginBottom: 14 },
  chip:        { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: Colors.border, marginRight: 8, backgroundColor: Colors.surface },
  chipActive:  { backgroundColor: Colors.green, borderColor: Colors.green },
  chipText:    { fontSize: 13, color: Colors.textMuted },
  chipTextActive: { color: '#fff', fontWeight: '600' },

  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  categoryChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface },
  categoryChipActive: { backgroundColor: Colors.green, borderColor: Colors.green },
  categoryChipText: { fontSize: 12, color: Colors.textMuted, fontWeight: '500' },
  categoryChipTextActive: { color: '#fff' },

  editActions: { flexDirection: 'row', gap: 10, marginTop: 4, marginBottom: 20 },
  cancelBtn:   { flex: 1, borderWidth: 1, borderColor: Colors.border, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  cancelBtnText: { fontSize: 14, fontWeight: '600', color: Colors.textMuted },
  saveBtn:     { flex: 1, backgroundColor: Colors.green, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  signOutBtn:  { borderWidth: 1, borderColor: '#fca5a5', borderRadius: 999, paddingVertical: 12, alignItems: 'center', marginTop: 10 },
  signOutText: { fontSize: 14, fontWeight: '600', color: Colors.danger },
});
