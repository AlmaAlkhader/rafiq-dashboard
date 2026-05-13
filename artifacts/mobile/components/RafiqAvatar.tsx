import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

export function RafiqAvatar({ size = 84 }: { size?: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(
      withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
  }, [t]);

  const float = useAnimatedStyle(() => ({
    transform: [{ translateY: -4 + t.value * -6 }],
  }));
  const halo = useAnimatedStyle(() => ({
    opacity: 0.25 + t.value * 0.35,
    transform: [{ scale: 0.9 + t.value * 0.2 }],
  }));

  return (
    <View style={[styles.wrap, { width: size * 1.6, height: size * 1.6 }]}>
      <Animated.View
        style={[
          styles.halo,
          { width: size * 1.4, height: size * 1.4, borderRadius: size },
          halo,
        ]}
      />
      <Animated.View
        style={[styles.body, { width: size, height: size, borderRadius: size / 2 }, float]}
      >
        <View style={styles.face}>
          <View style={styles.eyeRow}>
            <View style={styles.eye} />
            <View style={styles.eye} />
          </View>
          <View style={styles.mouth} />
        </View>
        <Text style={styles.tag}>رفيق</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", justifyContent: "center" },
  halo: {
    position: "absolute",
    backgroundColor: "#F5C45E",
  },
  body: {
    backgroundColor: "#F5C45E",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#F5C45E",
    shadowOpacity: 0.6,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
    elevation: 12,
  },
  face: { alignItems: "center", justifyContent: "center", gap: 6 },
  eyeRow: { flexDirection: "row", gap: 12 },
  eye: {
    width: 10,
    height: 10,
    borderRadius: 6,
    backgroundColor: "#1A0B2E",
  },
  mouth: {
    width: 22,
    height: 10,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    backgroundColor: "#1A0B2E",
  },
  tag: {
    position: "absolute",
    bottom: -22,
    fontFamily: "NotoSansArabic_700Bold",
    color: "#FFF8E7",
    fontSize: 16,
  },
});
