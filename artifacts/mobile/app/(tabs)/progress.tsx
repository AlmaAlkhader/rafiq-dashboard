import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInUp, FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AnimatedRing } from "@/components/AnimatedRing";
import { GradientBackground } from "@/components/GradientBackground";
import { GlassCard } from "@/components/GlassCard";
import { SectionLabel } from "@/components/Section";
import { letterStats, useHistory } from "@/hooks/useRafiqData";
import { ARABIC_LETTERS, LETTER_NAMES } from "@/lib/types";

function colorFor(acc: number): string {
  if (acc >= 0.8) return "#5BD4A0";
  if (acc >= 0.5) return "#F5C45E";
  return "#FF6B6B";
}

export default function Progress() {
  const insets = useSafeAreaInsets();
  const history = useHistory();
  const stats = useMemo(() => letterStats(history), [history]);

  const topPad =
    Platform.OS === "web" ? Math.max(insets.top, 67) + 8 : insets.top + 8;
  const bottomPad =
    Platform.OS === "web" ? 84 + 24 : insets.bottom + 84;

  const overall =
    Object.values(stats).reduce((s, v) => s + v.accuracy, 0) /
    Math.max(1, Object.keys(stats).length);

  return (
    <GradientBackground>
      <ScrollView
        contentContainerStyle={{
          paddingTop: topPad,
          paddingBottom: bottomPad,
          paddingHorizontal: 18,
          gap: 18,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(600)}>
          <Text style={styles.titleAr}>التقدم</Text>
          <Text style={styles.titleEn}>Progress</Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(100).duration(700)}>
          <GlassCard>
            <View style={styles.overallRow}>
              <AnimatedRing
                progress={isFinite(overall) ? overall : 0}
                size={120}
                stroke={12}
                color="#F5C45E"
              />
              <View style={{ flex: 1, marginLeft: 18 }}>
                <Text style={styles.overallLabel}>Overall accuracy</Text>
                <Text style={styles.overallValue}>
                  {Math.round((isFinite(overall) ? overall : 0) * 100)}
                  <Text style={styles.overallUnit}>%</Text>
                </Text>
                <Text style={styles.overallHint}>Across last 7 sessions</Text>
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        <SectionLabel ar="الحروف" en="Letter mastery" />

        {ARABIC_LETTERS.map((letter, idx) => {
          const s = stats[letter] ?? { accuracy: 0, trend: 0, attempts: 0 };
          const pct = Math.round(s.accuracy * 100);
          const color = colorFor(s.accuracy);
          const trendUp = s.trend > 0.02;
          const trendDown = s.trend < -0.02;
          return (
            <Animated.View
              key={letter}
              entering={FadeInUp.delay(150 + idx * 80).duration(600)}
            >
              <GlassCard>
                <View style={styles.letterRow}>
                  <AnimatedRing
                    progress={s.accuracy}
                    letter={letter}
                    size={80}
                    stroke={7}
                    color={color}
                  />
                  <View style={{ flex: 1, marginLeft: 16 }}>
                    <View style={styles.nameRow}>
                      <Text style={styles.letterName}>
                        {LETTER_NAMES[letter]}
                      </Text>
                      <View
                        style={[
                          styles.trendPill,
                          {
                            backgroundColor: trendUp
                              ? "rgba(91,212,160,0.18)"
                              : trendDown
                                ? "rgba(255,107,107,0.18)"
                                : "rgba(255,248,231,0.10)",
                          },
                        ]}
                      >
                        <Feather
                          name={
                            trendUp
                              ? "trending-up"
                              : trendDown
                                ? "trending-down"
                                : "minus"
                          }
                          size={12}
                          color={
                            trendUp
                              ? "#5BD4A0"
                              : trendDown
                                ? "#FF6B6B"
                                : "rgba(255,248,231,0.55)"
                          }
                        />
                        <Text
                          style={[
                            styles.trendText,
                            {
                              color: trendUp
                                ? "#5BD4A0"
                                : trendDown
                                  ? "#FF6B6B"
                                  : "rgba(255,248,231,0.55)",
                            },
                          ]}
                        >
                          {s.trend > 0 ? "+" : ""}
                          {Math.round(s.trend * 100)}%
                        </Text>
                      </View>
                    </View>

                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            width: `${pct}%`,
                            backgroundColor: color,
                          },
                        ]}
                      />
                    </View>

                    <View style={styles.metaRow}>
                      <Text style={[styles.pct, { color }]}>{pct}%</Text>
                      <Text style={styles.attempts}>
                        {s.attempts} attempts · last 7 days
                      </Text>
                    </View>
                  </View>
                </View>
              </GlassCard>
            </Animated.View>
          );
        })}
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  titleAr: {
    fontFamily: "Amiri_700Bold",
    color: "#F5C45E",
    fontSize: 36,
    lineHeight: 44,
  },
  titleEn: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.55)",
    fontSize: 13,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginTop: 2,
  },
  overallRow: { flexDirection: "row", alignItems: "center" },
  overallLabel: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.55)",
    fontSize: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  overallValue: {
    fontFamily: "Inter_700Bold",
    color: "#FFF8E7",
    fontSize: 48,
    lineHeight: 56,
    marginTop: 4,
  },
  overallUnit: {
    fontFamily: "Inter_500Medium",
    color: "#F5C45E",
    fontSize: 22,
  },
  overallHint: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.55)",
    fontSize: 12,
    marginTop: 2,
  },
  letterRow: { flexDirection: "row", alignItems: "center" },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  letterName: {
    fontFamily: "Inter_700Bold",
    color: "#FFF8E7",
    fontSize: 18,
  },
  trendPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  trendText: { fontFamily: "Inter_600SemiBold", fontSize: 11 },
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,248,231,0.10)",
    marginTop: 12,
    overflow: "hidden",
  },
  barFill: { height: "100%", borderRadius: 4 },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  pct: { fontFamily: "Inter_700Bold", fontSize: 16 },
  attempts: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.55)",
    fontSize: 11,
  },
});
