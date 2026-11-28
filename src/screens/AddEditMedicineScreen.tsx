import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { colors, fontSizes } from '../theme';
import { PixelButton, PixelInput, TimePresetPicker } from '../components';
import { useKeyboardHeight } from '../hooks';
import { isValidMedicineName, isValidTime } from '../utils/validation';
import { toShortTime } from '../utils/date';
import type { Medicine } from '../types';

interface AddEditMedicineScreenProps {
  medicine?: Medicine;
  onSave: (name: string, scheduledTime: string) => Promise<boolean>;
  onArchive?: (medicineId: string) => Promise<boolean>;
  onCancel: () => void;
}

export function AddEditMedicineScreen({
  medicine,
  onSave,
  onArchive,
  onCancel,
}: AddEditMedicineScreenProps) {
  const isEditing = !!medicine;
  const [name, setName] = useState(medicine?.name ?? '');
  const [scheduledTime, setScheduledTime] = useState(
    medicine ? toShortTime(medicine.scheduled_time) : '08:00'
  );
  const [nameError, setNameError] = useState('');
  const [timeError, setTimeError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const keyboardHeight = useKeyboardHeight();

  const handleSubmit = async () => {
    let valid = true;
    if (!isValidMedicineName(name)) {
      setNameError('Enter a medicine or vitamin name (1-100 chars)');
      valid = false;
    } else {
      setNameError('');
    }

    if (!isValidTime(scheduledTime)) {
      setTimeError('Use 24-hour HH:MM format (e.g. 08:00 or 20:30)');
      valid = false;
    } else {
      setTimeError('');
    }

    if (!valid) return;

    setBusy(true);
    const ok = await onSave(name.trim(), scheduledTime);
    setBusy(false);
    if (ok) onCancel();
  };

  const performArchive = async () => {
    if (!medicine || !onArchive) return;
    setBusy(true);
    const ok = await onArchive(medicine.id);
    setBusy(false);
    if (ok) onCancel();
  };

  const handleArchivePress = () => {
    if (Platform.OS === 'web') {
      setConfirmingDelete(true);
      return;
    }
    Alert.alert(
      'Remove Quest?',
      `Remove "${medicine?.name}" from daily quests? Past logs are preserved.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: performArchive },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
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
            <Text style={styles.kicker}>
              {isEditing ? 'EDIT MEDICINE QUEST' : 'NEW MEDICINE QUEST'}
            </Text>
            <Text style={styles.title}>
              {isEditing ? 'Update Quest' : 'Create Daily Quest'}
            </Text>
            <Text style={styles.subtitle}>
              Add once — everyone in your party sees it on the daily quest board.
            </Text>
          </View>

          <View style={styles.card}>
            <PixelInput
              label="MEDICINE OR VITAMIN NAME"
              icon="💊"
              placeholder="e.g. Vitamin D3, Morning Inhaler"
              value={name}
              onChangeText={val => {
                setName(val);
                if (nameError) setNameError('');
              }}
              error={nameError}
              maxLength={100}
            />

            <TimePresetPicker
              value={scheduledTime}
              onChange={val => {
                setScheduledTime(val);
                if (timeError) setTimeError('');
              }}
              error={timeError}
            />
          </View>

          <View style={styles.rewardCard}>
            <Text style={styles.rewardTitle}>⚔️ QUEST REWARDS</Text>
            <Text style={styles.rewardBody}>
              • +10 XP every time you complete this dose{'\n'}
              • +25 XP bonus when all your quests are done for the day
            </Text>
          </View>

          <View style={styles.actions}>
            <PixelButton
              title={busy ? 'SAVING…' : isEditing ? '💾  SAVE CHANGES' : '⚔️  ADD QUEST'}
              onPress={handleSubmit}
              disabled={busy}
            />

            {isEditing && onArchive && !confirmingDelete && (
              <PixelButton
                title="🗑️  REMOVE QUEST"
                variant="danger"
                onPress={handleArchivePress}
                disabled={busy}
              />
            )}

            {confirmingDelete && (
              <View style={styles.confirmBox}>
                <Text style={styles.confirmText}>
                  Remove "{medicine?.name}" from active quests?
                </Text>
                <View style={styles.confirmRow}>
                  <PixelButton
                    title="CONFIRM REMOVE"
                    variant="danger"
                    onPress={performArchive}
                    disabled={busy}
                    style={{ flex: 1 }}
                  />
                  <PixelButton
                    title="KEEP"
                    variant="secondary"
                    onPress={() => setConfirmingDelete(false)}
                    disabled={busy}
                  />
                </View>
              </View>
            )}

            <PixelButton
              title="CANCEL"
              variant="ghost"
              onPress={onCancel}
              disabled={busy}
            />
          </View>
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
    paddingBottom: 40,
    gap: 16,
  },
  header: {
    gap: 4,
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
    fontSize: fontSizes.title,
    fontWeight: '900',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    lineHeight: 20,
  },
  card: {
    backgroundColor: colors.card,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: 4,
    padding: 16,
    gap: 16,
  },
  rewardCard: {
    backgroundColor: colors.goldBg,
    borderWidth: 2,
    borderColor: colors.goldDark,
    borderRadius: 4,
    padding: 14,
    gap: 6,
  },
  rewardTitle: {
    color: colors.gold,
    fontSize: fontSizes.xs,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  rewardBody: {
    color: colors.goldLight,
    fontSize: fontSizes.xs,
    lineHeight: 18,
  },
  actions: {
    gap: 10,
  },
  confirmBox: {
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.redDark,
    borderRadius: 4,
    padding: 12,
    gap: 10,
  },
  confirmText: {
    color: colors.text,
    fontSize: fontSizes.sm,
    fontWeight: '700',
    textAlign: 'center',
  },
  confirmRow: {
    flexDirection: 'row',
    gap: 8,
  },
});
