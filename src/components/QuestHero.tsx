import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { colors, fontSizes } from '../theme';
import { ProgressBar } from './ProgressBar';

interface QuestHeroProps {
  completed: number;
  total: number;
  dateLabel: string;
}

export function QuestHero({ completed, total, dateLabel }: QuestHeroProps) {
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const allDone = percent === 100 && total > 0;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const sparkleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (allDone) {
      // Celebration pulse
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Sparkle rotation
      Animated.loop(
        Animated.timing(sparkleAnim, {
          toValue: 1,
          duration: 3000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
    } else {
      pulseAnim.setValue(1);
      sparkleAnim.setValue(0);
    }
  }, [allDone]);

  const sparkleRotate = sparkleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        allDone && styles.containerDone,
        { transform: [{ scale: pulseAnim }] },
      ]}
    >
      <View style={styles.topRow}>
        <View>
          <Text style={styles.title}>
            {allDone ? '🎉 ALL QUESTS DONE!' : '⚔️ TODAY\'S QUEST'}
          </Text>
          <Text style={styles.date}>{dateLabel}</Text>
        </View>
        {allDone && (
          <Animated.Text
            style={[styles.star, { transform: [{ rotate: sparkleRotate }] }]}
          >
            ✦
          </Animated.Text>
        )}
      </View>

      <View style={styles.numberRow}>
        <Text style={[styles.bigNumber, allDone && styles.bigNumberDone]}>
          {percent}%
        </Text>
        <Text style={styles.fraction}>
          {completed}/{total}
        </Text>
      </View>

      <ProgressBar
        percent={percent}
        height={12}
        color={allDone ? colors.primary : colors.gold}
        backgroundColor={colors.surface}
      />

      <Text style={styles.caption}>
        {total === 0
          ? 'No quests yet — add your first medicine below'
          : allDone
          ? 'Your party is healthy! 🌟'
          : `${total - completed} quest${total - completed !== 1 ? 's' : ''} remaining`}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: 4,
    padding: 18,
    gap: 10,
  },
  containerDone: {
    borderColor: colors.primaryDark,
    backgroundColor: colors.primaryBg,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    color: colors.gold,
    fontSize: fontSizes.sm,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  date: {
    color: colors.textMuted,
    fontSize: fontSizes.xs,
    marginTop: 2,
  },
  star: {
    fontSize: 28,
    color: colors.gold,
  },
  numberRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  bigNumber: {
    color: colors.gold,
    fontSize: 42,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  bigNumberDone: {
    color: colors.primary,
  },
  fraction: {
    color: colors.textSecondary,
    fontSize: fontSizes.lg,
    fontWeight: '700',
  },
  caption: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
  },
});
