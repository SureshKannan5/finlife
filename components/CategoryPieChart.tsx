/**
 * CategoryPieChart — 3D-style extruded pie chart
 * Tactile Maximalism: glowing segments, haptic feedback on tap
 * Built with react-native-svg for full control
 */
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { G, Path, Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, Fonts, Radii, Spacing } from '@constants/theme';
import { CategoryConfig } from '@constants/theme';

interface PieSlice {
  category: string;
  amount: number;
  color: string;
}

interface CategoryPieChartProps {
  data: PieSlice[];
  size?: number;
  currency?: string;
}

const polarToCartesian = (
  cx: number,
  cy: number,
  r: number,
  angleDeg: number
) => {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
};

const describeArc = (
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) => {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
};

export const CategoryPieChart: React.FC<CategoryPieChartProps> = ({
  data,
  size = 240,
  currency = '₹',
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const total = data.reduce((sum, d) => sum + d.amount, 0);
  const cx = size / 2;
  const cy = size / 2;
  const outerRadius = size * 0.42;
  const innerRadius = size * 0.25; // donut hole

  if (total === 0) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <Text style={styles.emptyText}>No expenses yet</Text>
      </View>
    );
  }

  let currentAngle = 0;
  const slices = data
    .filter((d) => d.amount > 0)
    .map((d, i) => {
      const angle = (d.amount / total) * 360;
      const startAngle = currentAngle;
      const endAngle = currentAngle + angle;
      currentAngle += angle;
      return { ...d, startAngle, endAngle, index: i };
    });

  const handleSlicePress = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedIndex(selectedIndex === index ? null : index);
  };

  const selectedSlice = selectedIndex !== null ? slices[selectedIndex] : null;
  const selectedConfig =
    selectedSlice ? CategoryConfig[selectedSlice.category] : null;

  return (
    <View style={styles.wrapper}>
      <View style={styles.chartContainer}>
        <Svg width={size} height={size}>
          <Defs>
            {slices.map((slice) => (
              <RadialGradient
                key={`grad-${slice.index}`}
                id={`grad-${slice.index}`}
                cx="50%"
                cy="50%"
                r="50%"
              >
                <Stop
                  offset="0%"
                  stopColor={slice.color}
                  stopOpacity="1"
                />
                <Stop
                  offset="100%"
                  stopColor={slice.color}
                  stopOpacity="0.7"
                />
              </RadialGradient>
            ))}
          </Defs>

          {/* Shadow extrusion layer (3D effect) */}
          <G transform={`translate(3, 5)`} opacity={0.3}>
            {slices.map((slice) => (
              <Path
                key={`shadow-${slice.index}`}
                d={describeArc(
                  cx,
                  cy,
                  outerRadius,
                  slice.startAngle,
                  slice.endAngle
                )}
                fill="#000"
              />
            ))}
          </G>

          {/* Main slices */}
          {slices.map((slice) => {
            const isSelected = selectedIndex === slice.index;
            const midAngle =
              (slice.startAngle + slice.endAngle) / 2 - 90;
            const pushRadius = isSelected ? 12 : 0;
            const dx =
              pushRadius * Math.cos((midAngle * Math.PI) / 180);
            const dy =
              pushRadius * Math.sin((midAngle * Math.PI) / 180);

            return (
              <G
                key={`slice-${slice.index}`}
                transform={`translate(${dx}, ${dy})`}
                onPress={() => handleSlicePress(slice.index)}
              >
                <Path
                  d={describeArc(
                    cx,
                    cy,
                    outerRadius,
                    slice.startAngle,
                    slice.endAngle
                  )}
                  fill={`url(#grad-${slice.index})`}
                  stroke={Colors.background}
                  strokeWidth={isSelected ? 3 : 2}
                  opacity={
                    selectedIndex !== null && !isSelected ? 0.5 : 1
                  }
                />
              </G>
            );
          })}

          {/* Donut hole */}
          <Circle
            cx={cx}
            cy={cy}
            r={innerRadius}
            fill={Colors.surface}
            stroke="rgba(255,255,255,0.05)"
            strokeWidth={1}
          />

          {/* Center text */}
          {selectedSlice ? (
            <>
              <Text
                style={[
                  styles.centerEmoji,
                  { position: 'absolute', top: cy - 28, left: cx - 16 },
                ]}
              >
                {selectedConfig?.emoji}
              </Text>
            </>
          ) : null}
        </Svg>

        {/* Center overlay text */}
        <View style={styles.centerOverlay}>
          {selectedSlice ? (
            <>
              <Text style={styles.centerEmoji}>{selectedConfig?.emoji}</Text>
              <Text
                style={[
                  styles.centerAmount,
                  { color: selectedSlice.color },
                ]}
              >
                {currency}
                {selectedSlice.amount.toLocaleString('en-IN')}
              </Text>
              <Text style={styles.centerCategory}>
                {selectedConfig?.label}
              </Text>
              <Text style={styles.centerPercent}>
                {((selectedSlice.amount / total) * 100).toFixed(1)}%
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.centerTotalLabel}>Total</Text>
              <Text style={styles.centerTotalAmount}>
                {currency}
                {total.toLocaleString('en-IN')}
              </Text>
            </>
          )}
        </View>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        {slices.map((slice) => {
          const config = CategoryConfig[slice.category];
          return (
            <TouchableOpacity
              key={slice.category}
              style={[
                styles.legendItem,
                selectedIndex === slice.index && styles.legendItemSelected,
              ]}
              onPress={() => handleSlicePress(slice.index)}
            >
              <View
                style={[
                  styles.legendDot,
                  { backgroundColor: slice.color },
                ]}
              />
              <Text style={styles.legendLabel}>{config?.emoji} {config?.label}</Text>
              <Text style={[styles.legendAmount, { color: slice.color }]}>
                {currency}
                {slice.amount.toLocaleString('en-IN')}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  chartContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: Colors.textMuted,
    fontSize: Fonts.sizes.md,
  },
  centerOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerEmoji: {
    fontSize: 24,
    marginBottom: 2,
  },
  centerAmount: {
    fontSize: Fonts.sizes.lg,
    fontWeight: Fonts.weights.bold,
  },
  centerCategory: {
    color: Colors.textSecondary,
    fontSize: Fonts.sizes.xs,
  },
  centerPercent: {
    color: Colors.textMuted,
    fontSize: Fonts.sizes.xs,
  },
  centerTotalLabel: {
    color: Colors.textSecondary,
    fontSize: Fonts.sizes.xs,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  centerTotalAmount: {
    color: Colors.textPrimary,
    fontSize: Fonts.sizes.lg,
    fontWeight: Fonts.weights.bold,
  },
  legend: {
    width: '100%',
    marginTop: Spacing.md,
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: Radii.md,
    gap: 8,
  },
  legendItemSelected: {
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: Fonts.sizes.sm,
  },
  legendAmount: {
    fontSize: Fonts.sizes.sm,
    fontWeight: Fonts.weights.semibold,
  },
});
