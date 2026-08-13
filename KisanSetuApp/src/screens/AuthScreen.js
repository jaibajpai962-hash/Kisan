import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import { Colors, Typography } from '../theme';
import { apiLogin, apiSignup } from '../api';
import { useAuth } from '../AuthContext';

export default function AuthScreen() {
  const { signIn } = useAuth();
  const [tab, setTab] = useState('login'); // 'login' | 'signup'

  // login state
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPass,  setLoginPass]  = useState('');

  // signup state
  const [signupName,  setSignupName]  = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPass,  setSignupPass]  = useState('');

  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!loginPhone || !loginPass) { Alert.alert('Error', 'Enter phone and password'); return; }
    setLoading(true);
    try {
      const d = await apiLogin(loginPhone, loginPass);
      if (d.success) {
        await signIn(d.token, d.phone_no);
      } else {
        Alert.alert('Login Failed', d.message || 'Invalid credentials');
      }
    } catch (e) {
      Alert.alert('Network Error', 'Could not reach server');
    } finally {
      setLoading(false);
    }
  }

  async function handleSignup() {
    if (!signupName || !signupPhone || !signupPass) {
      Alert.alert('Error', 'Name, phone and password are required');
      return;
    }
    if (signupPhone.length !== 10) { Alert.alert('Error', 'Enter a valid 10-digit phone number'); return; }
    if (signupPass.length < 6)     { Alert.alert('Error', 'Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const d = await apiSignup(signupName, signupPhone, signupEmail, signupPass);
      if (d.success) {
        Alert.alert('Account Created!', 'Please log in with your new credentials.');
        setTab('login');
        setLoginPhone(signupPhone);
      } else {
        Alert.alert('Sign Up Failed', d.message || 'Something went wrong');
      }
    } catch (e) {
      Alert.alert('Network Error', 'Could not reach server');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Header */}
        <View style={styles.hero}>
          <Text style={styles.logo}>🌾</Text>
          <Text style={styles.appName}>Kisan Setu</Text>
          <Text style={styles.tagline}>Empowering Farmers with Smart Technology</Text>
        </View>

        {/* Tab Switcher */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabBtn, tab === 'login' && styles.tabBtnActive]}
            onPress={() => setTab('login')}
          >
            <Text style={[styles.tabText, tab === 'login' && styles.tabTextActive]}>Log In</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, tab === 'signup' && styles.tabBtnActive]}
            onPress={() => setTab('signup')}
          >
            <Text style={[styles.tabText, tab === 'signup' && styles.tabTextActive]}>Sign Up</Text>
          </TouchableOpacity>
        </View>

        {/* Card */}
        <View style={styles.card}>
          {tab === 'login' ? (
            <>
              <Field label="Phone Number" value={loginPhone} onChangeText={setLoginPhone}
                placeholder="10-digit mobile number" keyboardType="phone-pad" maxLength={10} />
              <Field label="Password" value={loginPass} onChangeText={setLoginPass}
                placeholder="Enter password" secureTextEntry />
              <PrimaryBtn label="Log In" onPress={handleLogin} loading={loading} />
            </>
          ) : (
            <>
              <Field label="Full Name" value={signupName} onChangeText={setSignupName}
                placeholder="Enter your full name" />
              <Field label="Phone Number" value={signupPhone} onChangeText={setSignupPhone}
                placeholder="10-digit mobile number" keyboardType="phone-pad" maxLength={10} />
              <Field label="Email (optional)" value={signupEmail} onChangeText={setSignupEmail}
                placeholder="e.g. farmer@gmail.com" keyboardType="email-address" />
              <Field label="Set Password" value={signupPass} onChangeText={setSignupPass}
                placeholder="Minimum 6 characters" secureTextEntry />
              <PrimaryBtn label="Create Account" onPress={handleSignup} loading={loading} />
            </>
          )}
        </View>

        {/* Feature bullets */}
        <View style={styles.features}>
          {[
            ['📊', 'Central Farmer Dashboard'],
            ['🌾', 'Crop Progress Tracker'],
            ['📈', 'Live Mandi Market Prices'],
            ['📜', 'Government Scheme Finder'],
            ['🧪', 'Soil & Crop Health Advisor'],
          ].map(([icon, text]) => (
            <View key={text} style={styles.featureRow}>
              <Text style={styles.featureIcon}>{icon}</Text>
              <Text style={styles.featureText}>{text}</Text>
            </View>
          ))}
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── Small reusable components ────────────────────────────────────────────

function Field({ label, ...props }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor={Colors.textMuted} {...props} />
    </View>
  );
}

function PrimaryBtn({ label, onPress, loading }) {
  return (
    <TouchableOpacity style={styles.primaryBtn} onPress={onPress} disabled={loading}>
      {loading
        ? <ActivityIndicator color="#fff" />
        : <Text style={styles.primaryBtnText}>{label}</Text>}
    </TouchableOpacity>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root:       { flex: 1, backgroundColor: Colors.bg },
  scroll:     { padding: 20, paddingBottom: 40 },

  hero:       { alignItems: 'center', paddingVertical: 28 },
  logo:       { fontSize: 48, marginBottom: 6 },
  appName:    { fontSize: 28, fontWeight: '700', color: Colors.green, letterSpacing: -0.5 },
  tagline:    { fontSize: 13, color: Colors.textMuted, marginTop: 4, textAlign: 'center' },

  tabRow:     { flexDirection: 'row', backgroundColor: Colors.surfaceAlt, borderRadius: 999, padding: 3, marginBottom: 16 },
  tabBtn:     { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 999 },
  tabBtnActive: { backgroundColor: Colors.surface },
  tabText:    { fontSize: 15, fontWeight: '600', color: Colors.textMuted },
  tabTextActive: { color: Colors.green },

  card:       { backgroundColor: Colors.surface, borderRadius: 14, padding: 20, marginBottom: 20, elevation: 3, shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },

  field:      { marginBottom: 14 },
  label:      { fontSize: 13, fontWeight: '600', color: Colors.textMuted, marginBottom: 5 },
  input:      { borderWidth: 1, borderColor: Colors.border, borderRadius: 8, padding: 11, fontSize: 14, color: Colors.text, backgroundColor: Colors.bg },

  primaryBtn: { backgroundColor: Colors.green, borderRadius: 999, paddingVertical: 13, alignItems: 'center', marginTop: 6 },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  features:   { gap: 10 },
  featureRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: 10, padding: 12, elevation: 1 },
  featureIcon: { fontSize: 22, marginRight: 12 },
  featureText: { fontSize: 14, fontWeight: '500', color: Colors.text },
});
