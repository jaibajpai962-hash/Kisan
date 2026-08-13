import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from './src/AuthContext';
import { Colors } from './src/theme';

import AuthScreen        from './src/screens/AuthScreen';
import DashboardScreen   from './src/screens/DashboardScreen';
import CropTrackerScreen from './src/screens/CropTrackerScreen';
import MarketplaceScreen from './src/screens/MarketplaceScreen';
import GovSchemesScreen  from './src/screens/GovSchemesScreen';
import ProfileScreen     from './src/screens/ProfileScreen';

const Stack = createNativeStackNavigator();

const HEADER = {
  headerStyle:      { backgroundColor: Colors.surface },
  headerTintColor:  Colors.green,
  headerTitleStyle: { fontWeight: '700', color: Colors.text },
  headerBackTitleVisible: false,
};

function AppNavigator() {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.splash}>
        <Text style={styles.splashIcon}>🌾</Text>
        <Text style={styles.splashName}>Kisan Setu</Text>
        <ActivityIndicator color={Colors.green} style={{ marginTop: 20 }} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={HEADER}>
        {!token ? (
          // ── Unauthenticated stack ──────────────────────────────────
          <Stack.Screen
            name="Auth"
            component={AuthScreen}
            options={{ headerShown: false }}
          />
        ) : (
          // ── Authenticated stack ────────────────────────────────────
          <>
            <Stack.Screen
              name="Dashboard"
              component={DashboardScreen}
              options={{ title: '🌾 Kisan Setu', headerBackVisible: false }}
            />
            <Stack.Screen
              name="CropTracker"
              component={CropTrackerScreen}
              options={{ title: '🌾 Crop Progress Tracker' }}
            />
            <Stack.Screen
              name="Marketplace"
              component={MarketplaceScreen}
              options={{ title: '📈 Live Mandi Prices' }}
            />
            <Stack.Screen
              name="GovSchemes"
              component={GovSchemesScreen}
              options={{ title: '📜 Government Schemes' }}
            />
            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ title: '👤 My Profile' }}
            />
            <Stack.Screen
              name="CropSoil"
              component={CropSoilPlaceholder}
              options={{ title: '🧪 Soil & Crop Health' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// Placeholder for Crop & Soil — links to the web page
function CropSoilPlaceholder({ navigation }) {
  const { Colors: C } = require('./src/theme');
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.bg, padding: 24 }}>
      <Text style={{ fontSize: 48, marginBottom: 16 }}>🧪</Text>
      <Text style={{ fontSize: 20, fontWeight: '700', color: Colors.text, textAlign: 'center', marginBottom: 8 }}>
        Soil & Crop Health
      </Text>
      <Text style={{ fontSize: 14, color: Colors.textMuted, textAlign: 'center', lineHeight: 20 }}>
        The full Soil Analysis & Disease Detection feature is available on the Kisan Setu web app.{'\n\n'}
        Open the app in your browser for plant disease photo upload and crop recommendations.
      </Text>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: Colors.green,
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashIcon: { fontSize: 64, marginBottom: 12 },
  splashName: { fontSize: 32, fontWeight: '700', color: '#fff', letterSpacing: -0.5 },
});
