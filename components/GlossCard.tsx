/**
 * GlossCard — High-gloss frosted glass card
 * Tactile Maximalism: inner glow, chrome border, deep shadow
 */
import React from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Colors, Radii, Shadows, Spacing } from '@constants/theme';

interface GlossCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  gradient?: string[];
  pressable?: boolean;
  onPress?: () => void;
  glowColor?: string;
  radius?: number;
  padding?: number;
}

export const GlossCard: React.FC<GlossCardProps> = ({
  children,
  style,
  gradient = Colors.gradientCard,
  pressable = false,
  onPress,
  glowColor,
  radius = Radii.xl,
  padding = Spacing.lg,
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (pressable) {
      scale.value = withSpring(0.97, { damping: 15, stiffness: 400 });
    }
  };

  const handlePressOut = () => {
    if (pressable) {
      scale.value = withSpring(1, { damping: 8, stiffness: 300 });
      onPress?.();
    }
  };

  return (
    <Animated.View
      style={[
        animatedStyle,
        Shadows.card,
        glowColor
          ? {
              shadowColor: glowColor,
              shadowOpacity: 0.35,
              shadowRadius: 20,
              elevation: 16,
            }
          : {},
        style,
      ]}
      onTouchStart={handlePressIn}
      onTouchEnd={handlePressOut}
    >
      <LinearGradient
        colors={gradient as [string, string, ...string[]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.card,
          {
            borderRadius: radius,
            padding,
          },
        ]}
      >
        {/* Top gloss highlight */}
        <LinearGradient
          colors={[
            'rgba(255,255,255,0.12)',
            'rgba(255,255,255,0.04)',
            'rgba(255,255,255,0)',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0.6 }}
          style={[styles.gloss, { borderRadius: radius - 1 }]}
        />
        {children}
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    borderTopColor: 'rgba(255,255,255,0.20)',
    overflow: 'hidden',
    backgroundColor: Colors.surfaceElevated,
  },
  gloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 60,
    zIndex: 0,
  },
});
