import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, Modal, ActivityIndicator, Alert, RefreshControl,
} from 'react-native';
import { Colors, Shadows } from '../theme';
import { useAuth } from '../AuthContext';
import { apiGetCrops, apiAddCrop, apiUpdateCrop, apiDeleteCrop } from '../api';

const STAGES = ['Sowing', 'Germination', 'Vegetative', 'Flowering', 'Grain Filling', 'Maturity', 'Harvested'];

const HEALTH_COLORS = {
  Excellent: { bg: '#d1fae5', text: '#065f46' },
  Good:      { bg: Colors.greenLight, text: Colors.green },
  Fair:      { bg: '#fdf3dc', text: '#c47d0e' },
  Poor:      { bg: '#fdecea', text: '#c0392b' },
};

export default function CropTrackerScreen() {
  const { token } = useAuth();
  const [crops, setCrops]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAdd, setShowAdd]   = useState(false);

  // form state
  const [cropName, setCropName]       = useState('');
  const [variety,  setVariety]        = useState('');
  const [fieldName,setFieldName]      = useState('');
  const [sownDate, setSownDate]       = useState('');
  const [harvestDate, setHarvestDate] = useState('');
  const [stage,    setStage]          = useState('Sowing');
  const [health,   setHealth]         = useState('Good');
  const [notes,    setNotes]          = useState('');
  const [saving,   setSaving]         = useState(false);

  async function load() {
    try {
      const d = await apiGetCrops(token);
      if (d.success) setCrops(d.crops);
    } catch (_) {}
    setLoading(false);
    setRefreshing(false);
  }

  useEffect(() => { load(); }, []);

  async function handleAdd() {
    if (!cropName || !sownDate) { Alert.alert('Required', 'Crop name and sowing date are required'); return; }
    setSaving(true);
    try {
      const d = await apiAddCrop(token, { crop_name: cropName, variety, field_name: fieldName, sown_date: sownDate, expected_harvest: harvestDate || null, stage, health, notes });
      if (d.success) {
        setShowAdd(false);
        resetForm();
        load();
      } else {
        Alert.alert('Error', d.message || 'Failed to add crop');
      }
    } catch (_) { Alert.alert('Network Error', 'Could not reach server'); }
    setSaving(false);
  }

  async function advanceStage(crop) {
    const idx = STAGES.indexOf(crop.stage);
    if (idx >= STAGES.length - 1) { Alert.alert('Complete', 'Crop is already at final stage'); return; }
    const next = STAGES[idx + 1];
    try {
      const d = await apiUpdateCrop(token, crop.id, { stage: next });
      if (d.success) load();
      else Alert.alert('Error', d.message || 'Update failed');
    } catch (_) {}
  }

  async function handleDelete(id) {
    Alert.alert('Delete Crop', 'Are you sure you want to delete this crop?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          const d = await apiDeleteCrop(token, id);
          if (d.success) load();
        } catch (_) {}
      }},
    ]);
  }

  function resetForm() {
    setCropName(''); setVariety(''); setFieldName(''); setSownDate('');
    setHarvestDate(''); setStage('Sowing'); setHealth('Good'); setNotes('');
  }

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={Colors.green} /></View>;

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.green} />}
      >
        <View style={styles.topRow}>
          <Text style={styles.count}>{crops.length} crop{crops.length !== 1 ? 's' : ''} tracked</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
            <Text style={styles.addBtnText}>+ Add Crop</Text>
          </TouchableOpacity>
        </View>

        {crops.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🌱</Text>
            <Text style={styles.emptyTitle}>No crops tracked yet</Text>
            <Text style={styles.emptyDesc}>Tap "+ Add Crop" to start tracking your fields.</Text>
          </View>
        ) : (
          crops.map(c => <CropCard key={c.id} crop={c} onAdvance={() => advanceStage(c)} onDelete={() => handleDelete(c.id)} />)
        )}
      </ScrollView>

      {/* ADD CROP MODAL */}
      <Modal visible={showAdd} animationType="slide" presentationStyle="pageSheet">
        <ScrollView contentContainerStyle={styles.modal} keyboardShouldPersistTaps="handled">
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add New Crop</Text>
            <TouchableOpacity onPress={() => { setShowAdd(false); resetForm(); }}>
              <Text style={styles.modalClose}>✕</Text>
            </TouchableOpacity>
          </View>

          <Field label="Crop Name *"        value={cropName}    onChangeText={setCropName}    placeholder="e.g. Wheat, Rice" />
          <Field label="Variety / Hybrid"   value={variety}     onChangeText={setVariety}     placeholder="e.g. HD-2967" />
          <Field label="Field Name / Plot"  value={fieldName}   onChangeText={setFieldName}   placeholder="e.g. North Field" />
          <Field label="Sowing Date * (YYYY-MM-DD)" value={sownDate} onChangeText={setSownDate} placeholder="2024-06-01" keyboardType="numeric" />
          <Field label="Expected Harvest (YYYY-MM-DD)" value={harvestDate} onChangeText={setHarvestDate} placeholder="2024-10-15" keyboardType="numeric" />

          <Text style={styles.label}>Current Stage</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
            {STAGES.map(s => (
              <TouchableOpacity key={s} style={[styles.stageChip, stage === s && styles.stageChipActive]} onPress={() => setStage(s)}>
                <Text style={[styles.stageChipText, stage === s && styles.stageChipTextActive]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>Crop Health</Text>
          <View style={styles.healthRow}>
            {Object.keys(HEALTH_COLORS).map(h => (
              <TouchableOpacity key={h} style={[styles.healthChip, health === h && { backgroundColor: HEALTH_COLORS[h].bg, borderColor: HEALTH_COLORS[h].text }]} onPress={() => setHealth(h)}>
                <Text style={[styles.healthChipText, health === h && { color: HEALTH_COLORS[h].text }]}>{h}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Field label="Notes / Observations" value={notes} onChangeText={setNotes} placeholder="Any observations…" multiline numberOfLines={3} />

          <TouchableOpacity style={styles.saveBtn} onPress={handleAdd} disabled={saving}>
            {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Crop</Text>}
          </TouchableOpacity>
        </ScrollView>
      </Modal>
    </View>
  );
}

function CropCard({ crop, onAdvance, onDelete }) {
  const hc = HEALTH_COLORS[crop.health] || HEALTH_COLORS.Good;
  const idx = STAGES.indexOf(crop.stage);
  const pct = Math.round((idx / (STAGES.length - 1)) * 100);
  const sown = crop.sown_date ? new Date(crop.sown_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  const daysAgo = crop.sown_date ? Math.floor((Date.now() - new Date(crop.sown_date)) / 86400000) : null;

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={{ flex: 1 }}>
          <Text style={styles.cropName}>{crop.crop_name}{crop.field_name ? ` · ${crop.field_name}` : ''}</Text>
          {crop.variety ? <Text style={styles.cropVariety}>{crop.variety}</Text> : null}
        </View>
        <View style={[styles.healthBadge, { backgroundColor: hc.bg }]}>
          <Text style={[styles.healthBadgeText, { color: hc.text }]}>{crop.health}</Text>
        </View>
      </View>

      {/* Stage badge */}
      <View style={styles.stageBadge}>
        <Text style={styles.stageText}>{crop.stage}</Text>
      </View>

      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${pct}%` }]} />
      </View>
      <Text style={styles.progressLabel}>{pct}% — {idx + 1} of {STAGES.length} stages</Text>

      <Text style={styles.cardMeta}>🌱 Sown: {sown}{daysAgo !== null ? `  ·  Day ${daysAgo}` : ''}</Text>
      {crop.notes ? <Text style={styles.cardNotes}>{crop.notes}</Text> : null}

      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.advanceBtn} onPress={onAdvance}>
          <Text style={styles.advanceBtnText}>Advance Stage →</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
          <Text style={styles.deleteBtnText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Field({ label, ...props }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={[styles.input, props.multiline && { height: 80, textAlignVertical: 'top' }]}
        placeholderTextColor={Colors.textMuted} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.bg },

  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  count:  { fontSize: 14, color: Colors.textMuted, fontWeight: '500' },
  addBtn: { backgroundColor: Colors.green, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8 },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },

  empty:      { alignItems: 'center', paddingVertical: 50 },
  emptyIcon:  { fontSize: 40, marginBottom: 10 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 6 },
  emptyDesc:  { fontSize: 13, color: Colors.textMuted, textAlign: 'center' },

  card:       { backgroundColor: Colors.surface, borderRadius: 12, padding: 14, marginBottom: 12, ...Shadows.card },
  cardTop:    { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  cropName:   { fontSize: 15, fontWeight: '700', color: Colors.text },
  cropVariety:{ fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  healthBadge:{ paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  healthBadgeText: { fontSize: 11, fontWeight: '700' },
  stageBadge: { backgroundColor: Colors.greenLight, borderRadius: 999, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, marginBottom: 8 },
  stageText:  { fontSize: 11, fontWeight: '700', color: Colors.green },
  progressTrack: { height: 6, backgroundColor: Colors.surfaceAlt, borderRadius: 999, marginBottom: 4 },
  progressFill:  { height: 6, borderRadius: 999, backgroundColor: Colors.green },
  progressLabel: { fontSize: 11, color: Colors.textMuted, marginBottom: 6 },
  cardMeta:   { fontSize: 12, color: Colors.textMuted, marginBottom: 4 },
  cardNotes:  { fontSize: 12, color: Colors.textMuted, backgroundColor: Colors.bg, borderRadius: 6, padding: 8, marginBottom: 8 },
  cardActions:{ flexDirection: 'row', gap: 8 },
  advanceBtn: { borderWidth: 1, borderColor: Colors.green, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  advanceBtnText: { fontSize: 12, fontWeight: '600', color: Colors.green },
  deleteBtn:  { borderWidth: 1, borderColor: Colors.danger, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  deleteBtnText:  { fontSize: 12, fontWeight: '600', color: Colors.danger },

  modal:      { padding: 20, paddingBottom: 50 },
  modalHeader:{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.text },
  modalClose: { fontSize: 20, color: Colors.textMuted, padding: 4 },

  field:  { marginBottom: 14 },
  label:  { fontSize: 13, fontWeight: '600', color: Colors.textMuted, marginBottom: 5 },
  input:  { borderWidth: 1, borderColor: Colors.border, borderRadius: 8, padding: 11, fontSize: 14, color: Colors.text, backgroundColor: Colors.bg },

  chipScroll: { marginBottom: 14 },
  stageChip:  { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: Colors.border, marginRight: 8, backgroundColor: Colors.surface },
  stageChipActive: { backgroundColor: Colors.green, borderColor: Colors.green },
  stageChipText:   { fontSize: 13, color: Colors.textMuted, fontWeight: '500' },
  stageChipTextActive: { color: '#fff' },

  healthRow:  { flexDirection: 'row', gap: 8, marginBottom: 14 },
  healthChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface },
  healthChipText: { fontSize: 13, color: Colors.textMuted, fontWeight: '500' },

  saveBtn:    { backgroundColor: Colors.green, borderRadius: 999, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  saveBtnText:{ color: '#fff', fontWeight: '700', fontSize: 15 },
});
