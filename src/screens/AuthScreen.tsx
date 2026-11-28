import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  Animated, Easing, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { colors, fontSizes } from '../theme';
import { PixelButton, PixelInput, PixelAvatar } from '../components';
import { useKeyboardHeight } from '../hooks';
import { isValidEmail, isValidPassword } from '../utils/validation';

interface AuthScreenProps {
  pendingConfirmationEmail?: string | null;
  onSignIn: (email: string, password: string) => Promise<boolean>;
  onSignUp: (email: string, password: string) => Promise<boolean>;
  onResendConfirmation?: (email: string) => Promise<boolean>;
}

export function AuthScreen({
  pendingConfirmationEmail,
  onSignIn,
  onSignUp,
  onResendConfirmation,
}: AuthScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const keyboardHeight = useKeyboardHeight();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const formYRef = useRef(0);

  // Entrance animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const avatarBob = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        speed: 8,
        bounciness: 6,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(avatarBob, {
          toValue: -6,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(avatarBob, {
          toValue: 0,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const scrollToForm = () => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({
        y: Math.max(0, formYRef.current - 20),
        animated: true,
      });
    }, 120);
  };

  useEffect(() => {
    if (keyboardHeight > 0) {
      scrollToForm();
    }
  }, [keyboardHeight]);

  const validate = (): boolean => {
    let valid = true;
    if (!isValidEmail(email)) {
      setEmailError('Enter a valid email');
      valid = false;
    } else {
      setEmailError('');
    }
    if (!isValidPassword(password)) {
      setPasswordError('At least 6 characters');
      valid = false;
    } else {
      setPasswordError('');
    }
    return valid;
  };

  const handleAuth = async (mode: 'signin' | 'signup') => {
    if (!validate()) return;
    setBusy(true);
    const fn = mode === 'signin' ? onSignIn : onSignUp;
    await fn(email, password);
    setBusy(false);
  };

  const keyboardOpen = keyboardHeight > 0;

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
            keyboardOpen && styles.scrollKeyboardOpen,
            Platform.OS === 'android' && keyboardOpen
              ? { paddingBottom: keyboardHeight + 32 }
              : null,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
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
            {/* Hero */}
            <View style={styles.heroSection}>
              <Animated.View style={{ transform: [{ translateY: avatarBob }] }}>
                <PixelAvatar avatarId="healer" size={keyboardOpen ? 48 : 72} />
              </Animated.View>
              <Text style={styles.logo}>PIXEL FAMILY MEDS</Text>
              <Text style={styles.tagline}>Your family's daily quest</Text>
              {!keyboardOpen && (
                <Text style={styles.subtitle}>
                  Tiny checklists. Brave heroes. One team.
                </Text>
              )}
            </View>

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>⚔️</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Form */}
            <View
              style={styles.form}
              onLayout={e => {
                formYRef.current = e.nativeEvent.layout.y;
              }}
            >
              <PixelInput
                label="EMAIL"
                icon="📧"
                placeholder="hero@example.com"
                autoCapitalize="none"
                keyboardType="email-address"
                returnKeyType="next"
                value={email}
                onChangeText={val => {
                  setEmail(val);
                  if (emailError) setEmailError('');
                }}
                onFocus={scrollToForm}
                error={emailError}
              />
              <PixelInput
                label="PASSWORD"
                icon="🔑"
                placeholder="6+ characters"
                secureTextEntry
                returnKeyType="done"
                value={password}
                onChangeText={val => {
                  setPassword(val);
                  if (passwordError) setPasswordError('');
                }}
                onFocus={scrollToForm}
                error={passwordError}
              />
              <PixelButton
                title={busy ? 'LOADING…' : '⚔️  LOG IN'}
                onPress={() => handleAuth('signin')}
                disabled={busy}
              />
              <PixelButton
                title="🛡️  CREATE ACCOUNT"
                variant="secondary"
                onPress={() => handleAuth('signup')}
                disabled={busy}
              />
            </View>

            {pendingConfirmationEmail ? (
              <View style={styles.confirmCard}>
                <Text style={styles.confirmTitle}>📧 EMAIL VERIFICATION NEEDED</Text>
                <Text style={styles.confirmBody}>
                  Waiting on verification for {pendingConfirmationEmail}. If your link opens a
                  localhost error page on mobile, try tapping LOG IN anyway — or disable
                  "Confirm email" in Supabase Dashboard → Authentication → Providers → Email.
                </Text>
                {onResendConfirmation && (
                  <PixelButton
                    title={busy ? 'SENDING…' : '📨  RESEND CONFIRMATION'}
                    variant="secondary"
                    onPress={async () => {
                      setBusy(true);
                      await onResendConfirmation(pendingConfirmationEmail);
                      setBusy(false);
                    }}
                    disabled={busy}
                  />
                )}
              </View>
            ) : null}

            <Text style={styles.hint}>
              Each family member needs their own account.{'\n'}
              Your data is private and encrypted.
            </Text>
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
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingBottom: 40,
  },
  scrollKeyboardOpen: {
    justifyContent: 'flex-start',
    paddingTop: 12,
  },
  content: {
    gap: 20,
  },
  heroSection: {
    alignItems: 'center',
    gap: 8,
  },
  logo: {
    color: colors.primary,
    fontSize: fontSizes.xl,
    fontWeight: '900',
    letterSpacing: 3,
    fontFamily: 'monospace',
    marginTop: 4,
  },
  tagline: {
    color: colors.text,
    fontSize: fontSizes.xxl,
    fontWeight: '900',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fontSizes.md,
    textAlign: 'center',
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
    fontSize: 18,
  },
  form: {
    gap: 14,
  },
  hint: {
    color: colors.textMuted,
    fontSize: fontSizes.xs,
    textAlign: 'center',
    lineHeight: 18,
  },
  confirmCard: {
    backgroundColor: colors.goldBg,
    borderWidth: 2,
    borderColor: colors.goldDark,
    borderRadius: 4,
    padding: 14,
    gap: 10,
  },
  confirmTitle: {
    color: colors.gold,
    fontSize: fontSizes.xs,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  confirmBody: {
    color: colors.goldLight,
    fontSize: fontSizes.xs,
    lineHeight: 18,
  },
});
