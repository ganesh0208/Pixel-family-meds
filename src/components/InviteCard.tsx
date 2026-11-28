import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { colors, fontSizes } from '../theme';
import { hapticSuccess } from '../services/haptics';

interface InviteCardProps {
  code: string;
}

export function InviteCard({ code }: InviteCardProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(code);
    await hapticSuccess();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>⚔️ FAMILY INVITE CODE</Text>
        <View style={styles.glow} />
      </View>
      <Text style={styles.code}>{code}</Text>
      <Pressable onPress={handleCopy} style={styles.copyButton}>
        <Text style={styles.copyText}>
          {copied ? '✓ COPIED!' : '📋 TAP TO COPY'}
        </Text>
      </Pressable>
      <Text style={styles.hint}>
        Share this code with family members to join your party
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.goldBg,
    borderWidth: 3,
    borderColor: colors.goldDark,
    borderRadius: 4,
    padding: 16,
    gap: 8,
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: colors.gold,
    fontSize: fontSizes.sm,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  glow: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.gold,
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 3,
  },
  code: {
    color: colors.gold,
    fontWeight: '900',
    fontSize: 32,
    letterSpacing: 6,
    fontFamily: 'monospace',
  },
  copyButton: {
    backgroundColor: colors.gold + '22',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: colors.gold + '44',
  },
  copyText: {
    color: colors.goldLight,
    fontSize: fontSizes.xs,
    fontWeight: '800',
    letterSpacing: 1,
  },
  hint: {
    color: colors.goldDark,
    fontSize: fontSizes.xs,
    textAlign: 'center',
  },
});
