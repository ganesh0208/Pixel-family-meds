import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  Switch, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { colors, fontSizes } from '../theme';
import { AvatarPicker, InviteCard, PixelButton, PixelInput } from '../components';
import { useKeyboardHeight } from '../hooks';
import { isValidDisplayName } from '../utils/validation';
import {
  getNotificationsEnabled,
  setNotificationsEnabled,
  requestNotificationPermissions,
  syncMedicineNotifications,
} from '../services/notifications';
import type { Family, Medicine, MemberWithProfile } from '../types';

interface SettingsScreenProps {
  userId: string;
  userEmail?: string;
  family: Family;
  members: MemberWithProfile[];
  medicines: Medicine[];
  onUpdateProfile: (displayName: string, avatar: string) => Promise<boolean>;
  onSignOut: () => void;
}

export function SettingsScreen({
  userId,
  userEmail,
  family,
  members,
  medicines,
  onUpdateProfile,
  onSignOut,
}: SettingsScreenProps) {
  const currentMember = members.find(m => m.user_id === userId);
  const [displayName, setDisplayName] = useState(currentMember?.profile.display_name ?? '');
  const [avatar, setAvatar] = useState(currentMember?.profile.avatar ?? 'knight');
  const [nameError, setNameError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  const [remindersEnabled, setRemindersEnabled] = useState(false);
  const [reminderStatus, setReminderStatus] = useState('');
  const keyboardHeight = useKeyboardHeight();

  const ownMedCount = medicines.filter(m => m.owner_user_id === userId && m.is_active).length;

  useEffect(() => {
    if (currentMember) {
      setDisplayName(currentMember.profile.display_name);
      setAvatar(currentMember.profile.avatar);
    }
  }, [currentMember?.profile.display_name, currentMember?.profile.avatar]);

  useEffect(() => {
    getNotificationsEnabled(userId).then(enabled => {
      setRemindersEnabled(enabled);
    });
  }, [userId]);

  const handleSaveProfile = async () => {
    if (!isValidDisplayName(displayName)) {
      setNameError('Enter a name between 1 and 30 characters');
      return;
    }
    setNameError('');
    setSavingProfile(true);
    const ok = await onUpdateProfile(displayName, avatar);
    setSavingProfile(false);
    if (ok) {
      setSavedFlag(true);
      setTimeout(() => setSavedFlag(false), 2000);
    }
  };

  const handleToggleReminders = async (nextValue: boolean) => {
    if (Platform.OS === 'web') {
      setReminderStatus('Local reminders are supported on iOS and Android via Expo Go.');
      setRemindersEnabled(false);
      return;
    }

    if (nextValue) {
      const granted = await requestNotificationPermissions();
      if (!granted) {
        Alert.alert(
          'Notifications Disabled',
          'Please enable notifications in your device settings to receive daily quest reminders.'
        );
        setRemindersEnabled(false);
        await setNotificationsEnabled(userId, false);
        return;
      }
    }

    setRemindersEnabled(nextValue);
    await setNotificationsEnabled(userId, nextValue);
    const count = await syncMedicineNotifications(medicines, userId, nextValue);
    setReminderStatus(
      nextValue
        ? `Scheduled daily reminders for ${count} quest${count === 1 ? '' : 's'}.`
        : 'All quest reminders cleared.'
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          Platform.OS === 'android' && keyboardHeight > 0
            ? { paddingBottom: keyboardHeight + 36 }
            : null,
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.kicker}>HERO SETTINGS</Text>
          <Text style={styles.title}>Profile & Party</Text>
        </View>

        {/* Hero profile editor */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>🛡️ EDIT HERO PROFILE</Text>
          <PixelInput
            label="DISPLAY NAME"
            icon="✏️"
            placeholder="Your hero name"
            value={displayName}
            onChangeText={val => {
              setDisplayName(val);
              if (nameError) setNameError('');
            }}
            error={nameError}
          />
          <AvatarPicker selectedId={avatar} onSelect={setAvatar} />
          <PixelButton
            title={
              savingProfile
                ? 'SAVING…'
                : savedFlag
                ? '✓ HERO UPDATED!'
                : '💾  SAVE HERO PROFILE'
            }
            onPress={handleSaveProfile}
            disabled={savingProfile}
          />
        </View>

        {/* Reminders */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>🔔 QUEST REMINDERS</Text>
          <View style={styles.switchRow}>
            <View style={styles.switchInfo}>
              <Text style={styles.switchTitle}>Daily Medicine Alerts</Text>
              <Text style={styles.switchSub}>
                Notify on this device for your {ownMedCount} active quest
                {ownMedCount === 1 ? '' : 's'}.
              </Text>
            </View>
            <Switch
              value={remindersEnabled}
              onValueChange={handleToggleReminders}
              trackColor={{ false: colors.surface, true: colors.primaryDark }}
              thumbColor={remindersEnabled ? colors.primary : colors.textSecondary}
            />
          </View>
          {reminderStatus ? <Text style={styles.statusNote}>{reminderStatus}</Text> : null}
        </View>

        {/* Party Invite */}
        <InviteCard code={family.invite_code} />

        {/* Account */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>⚙️ ACCOUNT</Text>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>PARTY</Text>
            <Text style={styles.metaVal}>{family.name}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>ROLE</Text>
            <Text style={styles.metaVal}>
              {currentMember?.role === 'admin' ? '👑 Party Admin' : '🛡️ Member'}
            </Text>
          </View>
          {userEmail ? (
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>EMAIL</Text>
              <Text style={styles.metaVal} numberOfLines={1}>
                {userEmail}
              </Text>
            </View>
          ) : null}
          <PixelButton
            title="⏏  LOG OUT"
            variant="danger"
            onPress={onSignOut}
            style={{ marginTop: 6 }}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            ⚠️ This records self-reported adherence for family coordination, not verified
            medical ingestion. Follow your prescription and consult a healthcare professional
            when unsure.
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
  scroll: {
    padding: 16,
    paddingBottom: 36,
    gap: 14,
  },
  header: {
    gap: 2,
  },
  kicker: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },
  title: {
    color: colors.text,
    fontSize: fontSizes.xxl,
    fontWeight: '900',
  },
  card: {
    backgroundColor: colors.card,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: 4,
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    color: colors.gold,
    fontSize: fontSizes.sm,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  switchInfo: {
    flex: 1,
    gap: 3,
  },
  switchTitle: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '800',
  },
  switchSub: {
    color: colors.textMuted,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  statusNote: {
    color: colors.primaryLight,
    fontSize: fontSizes.xs,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  metaLabel: {
    color: colors.textMuted,
    fontSize: fontSizes.xs,
    fontWeight: '800',
    letterSpacing: 1,
  },
  metaVal: {
    color: colors.text,
    fontSize: fontSizes.sm,
    fontWeight: '700',
    flexShrink: 1,
  },
  footer: {
    padding: 12,
    backgroundColor: colors.surface,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  footerText: {
    color: colors.textMuted,
    fontSize: fontSizes.xs,
    lineHeight: 16,
    textAlign: 'center',
  },
});
