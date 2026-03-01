/**
 * BudgetProgressBar — Animated budget vs actual bar
 * Shows category spending with alert states
 */
import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Fonts, Radii, Spacing } from '@constants/theme';
import { CategoryConfig } from '@constants/theme';

interface BudgetProgressBarProps {
  category: string;
  spent: number;
  budget: number | null;
  currency?: string;
  delay?: number;
}

export const BudgetProgressBar: React.FC<BudgetProgressBarProps> = ({
  category,
  spent,
  budget,
  currency = '₹',
  delay = 0,
}) => {
  const progress = useSharedValue(0);
  const config = CategoryConfig[category];

  const percent = budget ? Math.min((spent / budget) * 100, 100) : null;
  const isOver = budget ? spent > budget : false;
  const isWarning = percent !== null ? percent >= 80 : false;
  const isCritical = percent !== null ? percent >= 95 : false;

  const barColor = isCritical
    ? Colors.danger
    : isWarning
    ? Colors.warning
    : config?.color ?? Colors.neonGreen;

  useEffect(() => {
    if (percent !== null) {
      progress.value = withDelay(
        delay,
        withTiming(percent, {
          duration: 1000,
          easing: Easing.out(Easing.cubic),
        })
      );
    }
  }, [percent]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.labelRow}>
          <Text style={styles.emoji}>{config?.emoji}</Text>
          <Text style={styles.categoryLabel}>{config?.label}</Text>
          {!budget && (
            <View style={styles.noCapBadge}>
              <Text style={styles.noCapText}>no cap</Text>
            </View>
          )}
        </View>
        <View style={styles.amountRow}>
          <Text style={[styles.spent, { color: barColor }]}>
            {currency}
            {spent.toLocaleString('en-IN')}
          </Text>
          {budget && (
            <Text style={styles.budget}>
              {' '}/{' '}
              {currency}
              {budget.toLocaleString('en-IN')}
            </Text>
          )}
        </View>
      </View>

      {budget && (
        <>
          <View style={styles.track}>
            <Animated.View style={[barStyle, styles.fillWrapper]}>
              <LinearGradient
                colors={[barColor, `${barColor}99`]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.fill}
              />
            </Animated.View>
          </View>
          <View style={styles.footer}>
            {isOver ? (
              <Text style={[styles.alert, { color: Colors.danger }]}>
                ⚠️ Over budget by {currency}
                {(spent - budget).toLocaleString('en-IN')}
              </Text>
            ) : isWarning ? (
              <Text style={[styles.alert, { color: Colors.warning }]}>
                ⚡ {(100 - percent!).toFixed(0)}% remaining
              </Text>
            ) : (
              <Text style={styles.safe}>
                {currency}
                {(budget - spent).toLocaleString('en-IN')} left
              </Text>
            )}
            <Text style={styles.percent}>
              {percent?.toFixed(0)}%
            </Text>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.xs,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  emoji: {
    fontSize: 18,
  },
  categoryLabel: {
    color: Colors.textPrimary,
    fontSize: Fonts.sizes.md,
    fontWeight: Fonts.weights.medium,
  },
  noCapBadge: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.full,
  },
  noCapText: {
    color: Colors.textMuted,
    fontSize: Fonts.sizes.xs,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  spent: {
    fontSize: Fonts.sizes.md,
    fontWeight: Fonts.weights.bold,
  },
  budget: {
    color: Colors.textMuted,
    fontSize: Fonts.sizes.sm,
  },
  track: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: Radii.full,
    overflow: 'hidden',
  },
  fillWrapper: {
    height: '100%',
    overflow: 'hidden',
  },
  fill: {
    flex: 1,
    borderRadius: Radii.full,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  alert: {
    fontSize: Fonts.sizes.xs,
    fontWeight: Fonts.weights.medium,
  },
  safe: {
    color: Colors.textMuted,
    fontSize: Fonts.sizes.xs,
  },
  percent: {
    color: Colors.textMuted,
    fontSize: Fonts.sizes.xs,
  },
});
