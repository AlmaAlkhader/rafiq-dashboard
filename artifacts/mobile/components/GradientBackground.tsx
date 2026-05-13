import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

const { width, height } = Dimensions.get("window");

export function GradientBackground({ children }: { children: React.ReactNode }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(
      withTiming(1, { duration: 14000, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
  }, [t]);

  const blob1 = useAnimatedStyle(() => ({
    transform: [
      { translateX: -120 + t.value * 120 },
      { translateY: -80 + t.value * 60 },
      { scale: 1 + t.value * 0.15 },
    ],
    opacity: 0.55 + t.value * 0.2,
  }));

  const blob2 = useAnimatedStyle(() => ({
    transform: [
      { translateX: 80 - t.value * 100 },
      { translateY: height * 0.35 + t.value * 80 },
      { scale: 1.1 - t.value * 0.1 },
    ],
    opacity: 0.5 - t.value * 0.15 + 0.1,
  }));

  const blob3 = useAnimatedStyle(() => ({
    transform: [
      { translateX: width * 0.4 - t.value * 60 },
      { translateY: height * 0.7 - t.value * 60 },
      { scale: 0.9 + t.value * 0.2 },
    ],
    opacity: 0.4 + t.value * 0.2,
  }));

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={["#0A0418", "#1A0B2E", "#2A0F4A"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <Animated.View style={[styles.blob, styles.gold, blob1]} />
      <Animated.View style={[styles.blob, styles.purple, blob2]} />
      <Animated.View style={[styles.blob, styles.goldSmall, blob3]} />
      <View style={styles.veil} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0A0418", overflow: "hidden" },
  veil: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(10,4,24,0.25)",
  },
  blob: {
    position: "absolute",
    width: 360,
    height: 360,
    borderRadius: 360,
  },
  gold: {
    backgroundColor: "#F5C45E",
    top: -60,
    left: -60,
  },
  goldSmall: {
    width: 240,
    height: 240,
    borderRadius: 240,
    backgroundColor: "#E8A93C",
    top: 0,
    left: 0,
  },
  purple: {
    backgroundColor: "#9B59FF",
    width: 420,
    height: 420,
    borderRadius: 420,
    top: 0,
    left: 0,
  },
});
