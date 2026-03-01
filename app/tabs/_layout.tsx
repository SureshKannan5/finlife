import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Radii, Fonts } from '@constants/theme';
import { LinearGradient } from 'expo-linear-gradient';

interface TabIconProps {
  emoji: string;
  label: string;
  focused: boolean;
}

const TabIcon = ({ emoji, label, focused }: TabIconProps) => (
  <View style={[styles.tabIcon, focused && styles.tabIconFocused]}>
    {focused && (
      <LinearGradient
        colors={[Colors.neonGreen + '33', 'transparent']}
        style={styles.tabGlow}
      />
    )}
    <Text style={styles.tabEmoji}>{emoji}</Text>
    <Text
      style={[
        styles.tabLabel,
        { color: focused ? Colors.neonGreen : Colors.textMuted },
      ]}
    >
      {label}
    </Text>
  </View>
);

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: 'rgba(255,255,255,0.06)',
          borderTopWidth: 1,
          height: 72,
          paddingBottom: 8,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🏠" label="Home" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={styles.addButton}>
              <LinearGradient
                colors={Colors.gradientGreen as [string, string]}
                style={styles.addButtonGradient}
              >
                <Text style={styles.addButtonIcon}>+</Text>
              </LinearGradient>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="reports"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="📊" label="Reports" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="⚙️" label="Settings" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
    position: 'relative',
    minWidth: 60,
  },
  tabIconFocused: {},
  tabGlow: {
    position: 'absolute',
    top: -4,
    left: -8,
    right: -8,
    bottom: -8,
    borderRadius: Radii.md,
  },
  tabEmoji: {
    fontSize: 22,
  },
  tabLabel: {
    fontSize: Fonts.sizes.xs,
    marginTop: 2,
    fontWeight: Fonts.weights.medium,
  },
  addButton: {
    marginTop: -20,
    shadowColor: Colors.neonGreen,
    shadowOpacity: 0.6,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
    elevation: 16,
  },
  addButtonGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.background,
  },
  addButtonIcon: {
    color: Colors.background,
    fontSize: 28,
    fontWeight: Fonts.weights.black,
    lineHeight: 30,
  },
});
