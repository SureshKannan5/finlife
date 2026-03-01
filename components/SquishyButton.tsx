/**
 * SquishyButton — Tactile Maximalism
 * Jelly/clay press effect with spring bounce-back animation
 * High-gloss surface with inner glow
 */
import React from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Radii, Fonts, Shadows } from '@constants/theme';

interface SquishyButtonProps {
  label: string;
  onPress: () => void;
  gradient?: string[];
  textColor?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  icon?: string;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
}

const SIZE_MAP = {
  sm: { paddingV: 10, paddingH: 18, fontSize: Fonts.sizes.sm, radius: Radii.md },
  md: { paddingV: 14, paddingH: 24, fontSize: Fonts.sizes.md, radius: Radii.lg },
  lg: { paddingV: 18, paddingH: 32, fontSize: Fonts.sizes.lg, radius: Radii.xl },
  xl: { paddingV: 22, paddingH: 40, fontSize: Fonts.sizes.xl, radius: Radii.xxl },
};

const VARIANT_GRADIENTS = {
  primary: Colors.gradientGreen,
  secondary: ['#1A2236', '#111827'],
  ghost: ['transparent', 'transparent'],
  danger: ['#FF4757', '#FF2D3B'],
};

export const SquishyButton: React.FC<SquishyButtonProps> = ({
  label,
  onPress,
  gradient,
  textColor,
  style,
  textStyle,
  size = 'md',
  icon,
  disabled = false,
  variant = 'primary',
}) => {
  const scale = useSharedValue(1);
  const squishY = useSharedValue(1);
  const glowOpacity = useSharedValue(0);

  const sizeConfig = SIZE_MAP[size];
  const resolvedGradient = gradient ?? VARIANT_GRADIENTS[variant];
  const resolvedTextColor =
    textColor ??
    (variant === 'primary' ? Colors.background : Colors.textPrimary);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scaleX: interpolate(squishY.value, [0.9, 1], [1.05, 1]) },
      { scaleY: scale.value },
    ],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    scale.value = withSpring(0.88, {
      damping: 10,
      stiffness: 400,
      mass: 0.8,
    });
    squishY.value = withSpring(0.9, { damping: 12, stiffness: 500 });
    glowOpacity.value = withTiming(1, { duration: 80 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, {
      damping: 6,
      stiffness: 300,
      mass: 0.6,
      overshootClamping: false,
    });
    squishY.value = withSpring(1, { damping: 8, stiffness: 350 });
    glowOpacity.value = withTiming(0, { duration: 200 });
    onPress();
  };

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={({ pressed }) => [{ opacity: disabled ? 0.5 : 1 }]}
    >
      <Animated.View style={[styles.wrapper, animatedStyle, style]}>
        {/* Glow layer */}
        <Animated.View
          style={[
            styles.glowLayer,
            { borderRadius: sizeConfig.radius + 6 },
            glowStyle,
          ]}
        />

        {/* Main button surface */}
        <LinearGradient
          colors={resolvedGradient as [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.button,
            {
              paddingVertical: sizeConfig.paddingV,
              paddingHorizontal: sizeConfig.paddingH,
              borderRadius: sizeConfig.radius,
            },
            variant === 'primary' && Shadows.button,
          ]}
        >
          {/* Inner gloss highlight */}
          <LinearGradient
            colors={['rgba(255,255,255,0.25)', 'rgba(255,255,255,0)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={[
              styles.glossOverlay,
              { borderRadius: sizeConfig.radius - 2 },
            ]}
          />

          <Text
            style={[
              styles.label,
              {
                fontSize: sizeConfig.fontSize,
                color: resolvedTextColor,
              },
              textStyle,
            ]}
          >
            {icon ? `${icon}  ${label}` : label}
          </Text>
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  glowLayer: {
    position: 'absolute',
    inset: -6,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: Colors.neonGreen,
    opacity: 0,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderTopColor: 'rgba(255,255,255,0.25)',
  },
  glossOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  label: {
    fontWeight: Fonts.weights.bold,
    letterSpacing: 0.5,
    zIndex: 1,
  },
});
