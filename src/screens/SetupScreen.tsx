import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { colors, fontSizes } from '../theme';
import { PixelAvatar } from '../components';

export function SetupScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.hero}>
          <PixelAvatar avatarId="mage" size={72} />
          <Text style={styles.logo}>PIXEL FAMILY MEDS</Text>
          <Text style={styles.heading}>A Little Setup First</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.stepTitle}>📜 STEP 1: CREATE SUPABASE PROJECT</Text>
          <Text style={styles.body}>
            Create a free project at <Text style={styles.highlight}>supabase.com</Text>.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.stepTitle}>⚡ STEP 2: RUN DATABASE SCHEMA</Text>
          <Text style={styles.body}>
            In your Supabase Dashboard, open the <Text style={styles.highlight}>SQL Editor</Text>, paste all contents of <Text style={styles.highlight}>supabase.sql</Text>, and click Run.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.stepTitle}>🔑 STEP 3: CONFIGURE .ENV</Text>
          <Text style={styles.body}>
            Create a <Text style={styles.highlight}>.env</Text> file in the project root with:
          </Text>
          <View style={styles.codeBlock}>
            <Text style={styles.codeText}>EXPO_PUBLIC_SUPABASE_URL=https://your-id.supabase.co</Text>
            <Text style={styles.codeText}>EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key</Text>
          </View>
        </View>

        <View style={styles.tipCard}>
          <Text style={styles.tipText}>
            💡 Restart Expo after creating the .env file (<Text style={styles.highlight}>npx expo start -c</Text>).
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    padding: 24,
    gap: 16,
    justifyContent: 'center',
  },
  hero: {
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  logo: {
    color: colors.primary,
    fontSize: fontSizes.sm,
    fontWeight: '900',
    letterSpacing: 2,
    fontFamily: 'monospace',
    marginTop: 8,
  },
  heading: {
    color: colors.text,
    fontSize: fontSizes.title,
    fontWeight: '900',
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.card,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: 4,
    padding: 16,
    gap: 8,
  },
  stepTitle: {
    color: colors.gold,
    fontSize: fontSizes.sm,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  body: {
    color: colors.textSecondary,
    fontSize: fontSizes.md,
    lineHeight: 22,
  },
  highlight: {
    color: colors.primary,
    fontWeight: '700',
  },
  codeBlock: {
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
    marginTop: 4,
  },
  codeText: {
    color: colors.text,
    fontFamily: 'monospace',
    fontSize: 11,
  },
  tipCard: {
    backgroundColor: colors.primaryBg,
    borderColor: colors.primaryDark,
    borderWidth: 2,
    borderRadius: 4,
    padding: 14,
  },
  tipText: {
    color: colors.primaryLight,
    fontSize: fontSizes.sm,
    lineHeight: 20,
    textAlign: 'center',
  },
});
