/**
 * BalancePill — Hero element on Dashboard
 * Shows remaining spendable balance with neon glow
 * Animates count-up on mount
 */
import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Fonts, Radii, Shadows, Spacing } from '@constants/theme';

interface BalancePillProps {
  balance: number;
  totalSpent: number;
  salary: number;
  currency?: string;
}

export const BalancePill: React.FC<BalancePillProps> = ({
  balance,
  totalSpent,
  salary,
  currency = '₹',
}) => {
  const progressWidth = useSharedValue(0);
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);

  const spentPercent = Math.min((totalSpent / salary) * 100, 100);
  const isLow = balance < salary * 0.2;
  const isCritical = balance < salary * 0.1;

  const glowColor = isCritical
    ? Colors.danger
    : isLow
    ? Colors.warning
    : Colors.neonGreen;

  useEffect(() => {
    scale.value = withSpring(1, { damping: 12, stiffness: 200 });
    opacity.value = withTiming(1, { duration: 400, easing: Easing.out(Easing.exp) });
    progressWidth.value = withDelay(
      300,
      withTiming(spentPercent, {
        duration: 1200,
        easing: Easing.out(Easing.cubic),
      })
    );
  }, [balance, spentPercent]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  return (
    <Animated.View style={[animatedStyle]}>
      <LinearGradient
        colors={['#111827', '#1A2236']}
        style={[
          styles.pill,
          {
            shadowColor: glowColor,
            shadowOpacity: 0.5,
            shadowRadius: 30,
            elevation: 20,
          },
        ]}
      >
        {/* Inner top gloss */}
        <LinearGradient
          colors={['rgba(255,255,255,0.10)', 'rgba(255,255,255,0)']}
          style={styles.gloss}
        />

        {/* Month label */}
        <Text style={styles.monthLabel}>
          {new Date().toLocaleString('default', {
            month: 'long',
            year: 'numeric',
          })}
        </Text>

        {/* Balance amount */}
        <View style={styles.balanceRow}>
          <Text style={[styles.currency, { color: glowColor }]}>{currency}</Text>
          <Text style={[styles.balanceAmount, { color: glowColor }]}>
            {balance.toLocaleString('en-IN')}
          </Text>
        </View>

        <Text style={styles.balanceLabel}>remaining this month</Text>

        {/* Progress bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <Animated.View
              style={[
                styles.progressFill,
                { backgroundColor: glowColor },
                progressStyle,
              ]}
            />
          </View>
          <Text style={styles.progressLabel}>
            {currency}
            {totalSpent.toLocaleString('en-IN')} spent of{' '}
            {currency}
            {salary.toLocaleString('en-IN')}
          </Text>
        </View>

        {/* Status badge */}
        <View
          style={[styles.statusBadge, { backgroundColor: `${glowColor}22` }]}
        >
          <View
            style={[styles.statusDot, { backgroundColor: glowColor }]}
          />
          <Text style={[styles.statusText, { color: glowColor }]}>
            {isCritical
              ? '⚠️ Low balance!'
              : isLow
              ? '⚡ Spending high'
              : '✓ On track'}
          </Text>
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  pill: {
    borderRadius: Radii.xxl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    borderTopColor: 'rgba(255,255,255,0.20)',
    overflow: 'hidden',
    alignItems: 'center',
    position: 'relative',
  },
  gloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 80,
    borderTopLeftRadius: Radii.xxl,
    borderTopRightRadius: Radii.xxl,
  },
  monthLabel: {
    color: Colors.textSecondary,
    fontSize: Fonts.sizes.sm,
    fontWeight: Fonts.weights.medium,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  currency: {
    fontSize: Fonts.sizes.xl,
    fontWeight: Fonts.weights.heavy,
    marginTop: 8,
    marginRight: 4,
  },
  balanceAmount: {
    fontSize: Fonts.sizes.display,
    fontWeight: Fonts.weights.black,
    letterSpacing: -2,
  },
  balanceLabel: {
    color: Colors.textSecondary,
    fontSize: Fonts.sizes.sm,
    marginBottom: Spacing.lg,
  },
  progressContainer: {
    width: '100%',
    alignItems: 'center',
  },
  progressTrack: {
    width: '100%',
    height: 8,
    backgroundColor: Colors.surfaceGlass,
    borderRadius: Radii.full,
    overflow: 'hidden',
    marginBottom: Spacing.xs,
  },
  progressFill: {
    height: '100%',
    borderRadius: Radii.full,
  },
  progressLabel: {
    color: Colors.textSecondary,
    fontSize: Fonts.sizes.xs,
    marginTop: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: Radii.full,
    marginTop: Spacing.md,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: Fonts.sizes.xs,
    fontWeight: Fonts.weights.semibold,
  },
});
