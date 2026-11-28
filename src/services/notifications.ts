import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { Medicine } from '../types';
import { formatTime } from '../utils/date';

const PREF_KEY_PREFIX = 'pixel_meds_reminders_';
const CHANNEL_ID = 'med-reminders';

// Configure foreground notification display
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function getNotificationsEnabled(userId: string): Promise<boolean> {
  const key = `${PREF_KEY_PREFIX}${userId}`;
  try {
    if (Platform.OS === 'web') {
      return localStorage.getItem(key) === 'true';
    }
    return (await SecureStore.getItemAsync(key)) === 'true';
  } catch {
    return false;
  }
}

export async function setNotificationsEnabled(userId: string, enabled: boolean): Promise<void> {
  const key = `${PREF_KEY_PREFIX}${userId}`;
  try {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, enabled ? 'true' : 'false');
      return;
    }
    await SecureStore.setItemAsync(key, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage failures
  }
}

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'Quest Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 200, 100, 200],
        lightColor: '#34d399',
      });
    }

    const existing = await Notifications.getPermissionsAsync();
    if (existing.status === 'granted') return true;

    const requested = await Notifications.requestPermissionsAsync();
    return requested.status === 'granted';
  } catch {
    return false;
  }
}

/**
 * Cancel existing local reminders and reschedule daily reminders
 * for the signed-in user's active medicines.
 */
export async function syncMedicineNotifications(
  medicines: Medicine[],
  userId: string,
  enabled: boolean
): Promise<number> {
  if (Platform.OS === 'web') return 0;

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!enabled) return 0;

    const granted = await requestNotificationPermissions();
    if (!granted) return 0;

    const ownMeds = medicines.filter(m => m.owner_user_id === userId && m.is_active);
    let scheduledCount = 0;

    for (const med of ownMeds) {
      const [hRaw, mRaw] = med.scheduled_time.split(':').map(Number);
      if (!Number.isFinite(hRaw) || !Number.isFinite(mRaw)) continue;
      const hour = Math.max(0, Math.min(23, hRaw));
      const minute = Math.max(0, Math.min(59, mRaw));

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `⚔️ Quest Due: ${med.name}`,
          body: `Scheduled for ${formatTime(med.scheduled_time)}. Tap to mark your dose taken!`,
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          channelId: Platform.OS === 'android' ? CHANNEL_ID : undefined,
          hour,
          minute,
        },
      });
      scheduledCount++;
    }

    return scheduledCount;
  } catch {
    return 0;
  }
}
