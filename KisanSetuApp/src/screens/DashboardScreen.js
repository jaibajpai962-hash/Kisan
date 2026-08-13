import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { Colors, Shadows } from '../theme';
import { useAuth } from '../AuthContext';
import { apiGetProfile } from '../api';

const ALERTS = [
  { id: 1, type: 'warning', message: 'HailStorm Alert — check local weather before heading to the field.' },
  { id: 2, type: 'success', message: 'New government scheme PM-KISAN installment released.' },
  { id: 3, type: 'info',    message: 'Soyabean prices expected to dip this season.' },
];

const ALERT_COLORS = {
  warning: { bg: '#fff6e8', border: '#f7dfb0', icon: '⚠️' },
  success: { bg: '#eafaf0', border: '#c9f0d8', icon: '✅' },
  info:    { bg: '#eaf1ff', border: '#cfe0ff', icon: 'ℹ️' },
};

export default function DashboardScreen({ navigation }) {
  const { token, signOut } = useAuth();
  const [profile, setProfile]     = useState(null);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    try {
      const d = await apiGetProfile(token);
      if (d.success) setProfile(d.profile);
    } catch (_) {}
    setLoading(false);
    setRefreshing(false);
  }

  useEffect(() => { load(); }, []);

  const navCards = [
    { icon: '🌾', label: 'Crop Tracker',      screen: 'CropTracker' },
    { icon: '📈', label: 'Mandi Prices',       screen: 'Marketplace' },
    { icon: '📜', label: 'Govt Schemes',       screen: 'GovSchemes' },
    { icon: '🧪', label: 'Soil & Crops',       screen: 'CropSoil' },
    { icon: '👤', label: 'My Profile',         screen: 'Profile' },
  ];

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.green} />
      </View>
    );
  }

  const farmerName = profile?.name || 'Farmer';

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.scroll}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.green} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>Dashboard</Text>
          <Text style={styles.welcome}>Welcome 👋, {farmerName}!</Text>
          {profile?.state ? (
            <Text style={styles.location}>📍 {[profile.district, profile.state].filter(Boolean).join(', ')}</Text>
          ) : null}
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={signOut}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Alerts */}
      <Text style={styles.sectionTitle}>Alerts</Text>
      {ALERTS.map(a => {
        const c = ALERT_COLORS[a.type];
        return (
          <View key={a.id} style={[styles.alertCard, { backgroundColor: c.bg, borderColor: c.border }]}>
            <Text style={styles.alertIcon}>{c.icon}</Text>
            <Text style={styles.alertText}>{a.message}</Text>
          </View>
        );
      })}

      {/* Navigation cards */}
      <Text style={styles.sectionTitle}>Features</Text>
      <View style={styles.navGrid}>
        {navCards.map(card => (
          <TouchableOpacity
            key={card.screen}
            style={styles.navCard}
            onPress={() => navigation.navigate(card.screen)}
          >
            <Text style={styles.navIcon}>{card.icon}</Text>
            <Text style={styles.navLabel}>{card.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Profile summary */}
      {profile && (profile.land_acres > 0 || profile.main_crop) && (
        <View style={styles.profileCard}>
          <Text style={styles.profileTitle}>Your Farm Profile</Text>
          <View style={styles.profileRow}>
            {profile.land_acres > 0 && <Chip label={`🌾 ${profile.land_acres} acres`} />}
            {profile.category    && <Chip label={profile.category} />}
            {profile.main_crop   && <Chip label={`Primary: ${profile.main_crop}`} />}
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
            <Text style={styles.editLink}>Edit Profile →</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

function Chip({ label }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root:    { flex: 1, backgroundColor: Colors.bg },
  scroll:  { padding: 16, paddingBottom: 40 },
  center:  { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.bg },

  header:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  eyebrow: { fontSize: 12, fontWeight: '600', color: Colors.green, textTransform: 'uppercase', letterSpacing: 0.5 },
  welcome: { fontSize: 22, fontWeight: '700', color: Colors.text, marginTop: 2 },
  location:{ fontSize: 13, color: Colors.textMuted, marginTop: 2 },
  logoutBtn:{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: Colors.border },
  logoutText:{ fontSize: 13, fontWeight: '600', color: Colors.textMuted },

  sectionTitle: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 10, marginTop: 8 },

  alertCard: { flexDirection: 'row', alignItems: 'flex-start', borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 8 },
  alertIcon: { fontSize: 16, marginRight: 8, marginTop: 1 },
  alertText: { flex: 1, fontSize: 13, color: Colors.text, lineHeight: 18 },

  navGrid:  { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  navCard:  { width: '47%', backgroundColor: Colors.surface, borderRadius: 12, padding: 16, alignItems: 'center', ...Shadows.card },
  navIcon:  { fontSize: 30, marginBottom: 8 },
  navLabel: { fontSize: 13, fontWeight: '600', color: Colors.text, textAlign: 'center' },

  profileCard: { backgroundColor: Colors.surface, borderRadius: 12, padding: 16, ...Shadows.card },
  profileTitle:{ fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 10 },
  profileRow:  { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chip:        { backgroundColor: Colors.greenLight, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  chipText:    { fontSize: 12, fontWeight: '600', color: Colors.green },
  editLink:    { fontSize: 13, fontWeight: '600', color: Colors.green },
});
