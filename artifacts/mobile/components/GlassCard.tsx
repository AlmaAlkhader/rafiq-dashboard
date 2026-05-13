import { BlurView } from "expo-blur";
import React from "react";
import { Platform, StyleSheet, View, type ViewStyle } from "react-native";

export function GlassCard({
  children,
  style,
  intensity = 40,
}: {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  intensity?: number;
}) {
  if (Platform.OS === "ios") {
    return (
      <BlurView
        intensity={intensity}
        tint="dark"
        style={[styles.card, style]}
      >
        <View style={styles.inner}>{children}</View>
      </BlurView>
    );
  }
  return <View style={[styles.card, styles.fallback, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(245,196,94,0.22)",
  },
  inner: {
    padding: 20,
    backgroundColor: "rgba(26,11,46,0.35)",
  },
  fallback: {
    padding: 20,
    backgroundColor: "rgba(40,20,70,0.55)",
  },
});
