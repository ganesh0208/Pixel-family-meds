import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { colors } from '../theme';

interface ProgressBarProps {
  percent: number;
  height?: number;
  color?: string;
  backgroundColor?: string;
  animated?: boolean;
}

export function ProgressBar({
  percent,
  height = 10,
  color = colors.primary,
  backgroundColor = colors.surface,
  animated = true,
}: ProgressBarProps) {
  const widthAnim = useRef(new Animated.Value(0)).current;
  const clampedPercent = Math.max(0, Math.min(100, percent));

  useEffect(() => {
    if (animated) {
      Animated.spring(widthAnim, {
        toValue: clampedPercent,
        useNativeDriver: false,
        speed: 8,
        bounciness: 3,
      }).start();
    } else {
      widthAnim.setValue(clampedPercent);
    }
  }, [clampedPercent, animated]);

  const width = widthAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.track, { height, backgroundColor, borderRadius: height / 2 }]}>
      <Animated.View
        style={[
          styles.fill,
          {
            height,
            backgroundColor: color,
            borderRadius: height / 2,
            width,
          },
        ]}
      />
      {/* Pixel shine effect */}
      {clampedPercent > 10 && (
        <Animated.View
          style={[
            styles.shine,
            {
              height: Math.max(2, height / 3),
              width,
              borderRadius: height / 4,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    overflow: 'hidden',
    position: 'relative',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  shine: {
    position: 'absolute',
    left: 4,
    top: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
});
