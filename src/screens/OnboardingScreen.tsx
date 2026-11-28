import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  Animated, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { colors, fontSizes } from '../theme';
import { PixelButton, PixelInput, AvatarPicker } from '../components';
import { useKeyboardHeight } from '../hooks';
import { isValidDisplayName, isValidFamilyName, isValidInviteCode } from '../utils/validation';

interface OnboardingScreenProps {
  onCreateFamily: (familyName: string, displayName: string, avatar: string) => Promise<boolean>;
  onJoinFamily: (inviteCode: string, displayName: string, avatar: string) => Promise<boolean>;
  onSignOut: () => void;
}

export function OnboardingScreen({
  onCreateFamily,
  onJoinFamily,
  onSignOut,
}: OnboardingScreenProps) {
  const [displayName, setDisplayName] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [avatar, setAvatar] = useState('knight');
  const [busy, setBusy] = useState(false);
  const [nameError, setNameError] = useState('');
  const [familyError, setFamilyError] = useState('');
  const [codeError, setCodeError] = useState('');

  const keyboardHeight = useKeyboardHeight();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const sectionYRef = useRef<{ profile: number; create: number; join: number }>({
    profile: 0,
    create: 0,
    join: 0,
  });

  const scrollToSection = (key: 'profile' | 'create' | 'join') => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({
        y: Math.max(0, sectionYRef.current[key] - 16),
        animated: true,
      });
    }, 120);
  };

  // Entrance animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        speed: 8,
        bounciness: 5,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleCreate = async () => {
    let valid = true;
    if (!isValidDisplayName(displayName)) {
      setNameError('Enter your hero name (1-30 chars)');
      valid = false;
    } else {
      setNameError('');
    }
    if (!isValidFamilyName(familyName)) {
      setFamilyError('Enter a family name (1-50 chars)');
      valid = false;
    } else {
      setFamilyError('');
    }
    if (!valid) return;
    setBusy(true);
    await onCreateFamily(familyName, displayName, avatar);
    setBusy(false);
  };

  const handleJoin = async () => {
    let valid = true;
    if (!isValidDisplayName(displayName)) {
      setNameError('Enter your hero name (1-30 chars)');
      valid = false;
    } else {
      setNameError('');
    }
    if (!isValidInviteCode(inviteCode)) {
      setCodeError('Enter a valid 4-8 character invite code');
      valid = false;
    } else {
      setCodeError('');
    }
    if (!valid) return;
    setBusy(true);
    await onJoinFamily(inviteCode, displayName, avatar);
    setBusy(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[
            styles.scroll,
            Platform.OS === 'android' && keyboardHeight > 0
              ? { paddingBottom: keyboardHeight + 36 }
              : null,
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.logo}>PIXEL FAMILY MEDS</Text>
              <Text style={styles.title}>Start Your Party</Text>
              <Text style={styles.subtitle}>
                Create a new family group or join an existing one with an invite code.
              </Text>
            </View>

            {/* Profile setup */}
            <View
              style={styles.section}
              onLayout={e => {
                sectionYRef.current.profile = e.nativeEvent.layout.y;
              }}
            >
              <Text style={styles.sectionTitle}>👤 YOUR HERO PROFILE</Text>
              <PixelInput
                label="DISPLAY NAME"
                icon="✏️"
                placeholder="Your name"
                value={displayName}
                onChangeText={val => {
                  setDisplayName(val);
                  if (nameError) setNameError('');
                }}
                onFocus={() => scrollToSection('profile')}
                error={nameError}
              />
              <AvatarPicker selectedId={avatar} onSelect={setAvatar} />
            </View>

            {/* Create family */}
            <View
              style={styles.section}
              onLayout={e => {
                sectionYRef.current.create = e.nativeEvent.layout.y;
              }}
            >
              <Text style={styles.sectionTitle}>🏰 CREATE A FAMILY</Text>
              <PixelInput
                label="FAMILY NAME"
                icon="🏠"
                placeholder="e.g. The Patels"
                value={familyName}
                onChangeText={val => {
                  setFamilyName(val);
                  if (familyError) setFamilyError('');
                }}
                onFocus={() => scrollToSection('create')}
                error={familyError}
              />
              <PixelButton
                title={busy ? 'CREATING…' : '🏰  CREATE FAMILY'}
                onPress={handleCreate}
                disabled={busy}
              />
            </View>

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Join family */}
            <View
              style={styles.section}
              onLayout={e => {
                sectionYRef.current.join = e.nativeEvent.layout.y;
              }}
            >
              <Text style={styles.sectionTitle}>🤝 JOIN A FAMILY</Text>
              <PixelInput
                label="INVITE CODE"
                icon="🔗"
                placeholder="e.g. ABC123"
                autoCapitalize="characters"
                value={inviteCode}
                onChangeText={val => {
                  setInviteCode(val);
                  if (codeError) setCodeError('');
                }}
                onFocus={() => scrollToSection('join')}
                error={codeError}
              />
              <PixelButton
                title={busy ? 'JOINING…' : '🤝  JOIN FAMILY'}
                variant="secondary"
                onPress={handleJoin}
                disabled={busy}
              />
            </View>

            {/* Sign out */}
            <PixelButton
              title="LOG OUT"
              variant="ghost"
              onPress={onSignOut}
            />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    padding: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  content: {
    gap: 20,
  },
  header: {
    gap: 6,
  },
  logo: {
    color: colors.primary,
    fontSize: fontSizes.sm,
    fontWeight: '900',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },
  title: {
    color: colors.text,
    fontSize: fontSizes.title,
    fontWeight: '900',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fontSizes.md,
    lineHeight: 20,
  },
  section: {
    gap: 12,
    backgroundColor: colors.card,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: 4,
    padding: 16,
  },
  sectionTitle: {
    color: colors.gold,
    fontSize: fontSizes.sm,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 2,
    backgroundColor: colors.border,
  },
  dividerText: {
    color: colors.textMuted,
    fontSize: fontSizes.sm,
    fontWeight: '900',
    letterSpacing: 2,
  },
});
