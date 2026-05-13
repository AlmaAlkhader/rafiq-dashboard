import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";

import { GradientBackground } from "@/components/GradientBackground";
import { GlassCard } from "@/components/GlassCard";
import { RafiqAvatar } from "@/components/RafiqAvatar";
import { SectionLabel } from "@/components/Section";
import { fetchInsights } from "@/lib/api";
import { getGreeting } from "@/lib/greeting";
import {
  computeStreak,
  letterStats,
  useCurrentSession,
  useHistory,
  useSettings,
} from "@/hooks/useRafiqData";
import { ARABIC_LETTERS, LETTER_NAMES } from "@/lib/types";

export default function Home() {
  const insets = useSafeAreaInsets();
  const settings = useSettings();
  const history = useHistory();
  const { session, score, results } = useCurrentSession();
  const greeting = getGreeting(settings.childName);
  const streak = computeStreak(history);
  const stats = useMemo(() => letterStats(history), [history]);

  const totalSessions = history.length;
  const avgScore = useMemo(() => {
    if (history.length === 0) return 0;
    return (
      history.reduce((s, h) => s + (h.score ?? 0), 0) / history.length
    );
  }, [history]);

  const insightsQuery = useQuery({
    queryKey: ["insights", settings.childName, history.length],
    queryFn: () =>
      fetchInsights({
        childName: settings.childName,
        history: history.slice(0, 14),
      }),
    enabled: history.length > 0,
    staleTime: 1000 * 60 * 10,
  });

  const topPad =
    Platform.OS === "web" ? Math.max(insets.top, 67) + 8 : insets.top + 8;
  const bottomPad =
    Platform.OS === "web" ? 84 + 24 : insets.bottom + 84;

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
        <Animated.View entering={FadeInDown.duration(600)} style={styles.hero}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greetingAr}>{greeting.ar}</Text>
            <Text style={styles.greetingEn}>{greeting.en}</Text>
            <Text style={styles.subtitle}>
              {settings.childName
                ? `Here's how ${settings.childName} is doing today`
                : "Welcome to Rafiq"}
            </Text>
          </View>
          <RafiqAvatar size={72} />
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(100).duration(700)}>
          <GlassCard>
            <View style={styles.row}>
              <View style={styles.streakIcon}>
                <Feather name="zap" size={22} color="#F5C45E" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitleAr}>سلسلة التعلم</Text>
                <Text style={styles.cardSub}>Learning streak</Text>
              </View>
              <View style={styles.streakNumWrap}>
                <Text style={styles.streakNum}>{streak}</Text>
                <Text style={styles.streakUnit}>days</Text>
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(200).duration(700)}>
          <GlassCard>
            <View style={styles.sessionHeader}>
              <View style={{ flex: 1 }}>
                <SectionLabel ar="جلسة اليوم" en="Today's session" />
                <Text style={styles.sessionStatus}>
                  {session?.status === "active"
                    ? "Live now with Rafiq"
                    : session?.status === "completed"
                      ? "Completed"
                      : "Waiting to start"}
                </Text>
              </View>
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      session?.status === "active"
                        ? "#5BD4A0"
                        : session?.status === "completed"
                          ? "#F5C45E"
                          : "rgba(255,248,231,0.25)",
                  },
                ]}
              />
            </View>

            <View style={styles.scoreRow}>
              {[0, 1, 2].map((i) => {
                const r = results[i];
                const filled = score != null && i < score;
                const correct = r?.correct;
                return (
                  <View
                    key={i}
                    style={[
                      styles.scoreSlot,
                      {
                        backgroundColor: filled
                          ? correct === false
                            ? "rgba(255,107,107,0.18)"
                            : "rgba(245,196,94,0.22)"
                          : "rgba(255,248,231,0.06)",
                        borderColor: filled
                          ? correct === false
                            ? "#FF6B6B"
                            : "#F5C45E"
                          : "rgba(255,248,231,0.18)",
                      },
                    ]}
                  >
                    {r?.letter ? (
                      <Text style={styles.scoreLetter}>{String(r.letter)}</Text>
                    ) : (
                      <Feather
                        name="circle"
                        size={20}
                        color="rgba(255,248,231,0.4)"
                      />
                    )}
                  </View>
                );
              })}
            </View>

            <View style={styles.scoreLabelRow}>
              <Text style={styles.cardSub}>Live score</Text>
              <Text style={styles.scoreText}>
                {score ?? 0}
                <Text style={styles.scoreOf}> / 3</Text>
              </Text>
            </View>
          </GlassCard>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(300).duration(700)}>
          <GlassCard>
            <View style={styles.row}>
              <View style={styles.sparkle}>
                <Feather name="star" size={20} color="#1A0B2E" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitleAr}>رؤى رفيق الذكية</Text>
                <Text style={styles.cardSub}>AI-powered insight</Text>
              </View>
            </View>

            {insightsQuery.isLoading ? (
              <Text style={styles.insightLoading}>
                Rafiq is reading the latest sessions…
              </Text>
            ) : insightsQuery.data ? (
              <View style={{ gap: 12, marginTop: 14 }}>
                <Text style={styles.insightText}>
                  {insightsQuery.data.summary}
                </Text>
                {insightsQuery.data.focusLetter ? (
                  <View style={styles.focusRow}>
                    <View style={styles.focusBadge}>
                      <Text style={styles.focusLetter}>
                        {insightsQuery.data.focusLetter}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.focusTitle}>Today's focus letter</Text>
                      <Text style={styles.focusReason}>
                        {insightsQuery.data.focusReason}
                      </Text>
                    </View>
                  </View>
                ) : null}
                {insightsQuery.data.encouragement ? (
                  <Text style={styles.encourage}>
                    {insightsQuery.data.encouragement}
                  </Text>
                ) : null}
              </View>
            ) : (
              <Text style={styles.insightLoading}>
                Insights will appear after the first session.
              </Text>
            )}
          </GlassCard>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(400).duration(700)}>
          <SectionLabel ar="إحصائيات سريعة" en="Quick stats" />
          <View style={styles.statsGrid}>
            <Pressable style={styles.statTile}>
              <Feather name="layers" size={18} color="#F5C45E" />
              <Text style={styles.statValue}>{totalSessions}</Text>
              <Text style={styles.statLabel}>Sessions</Text>
            </Pressable>
            <Pressable style={styles.statTile}>
              <Feather name="award" size={18} color="#F5C45E" />
              <Text style={styles.statValue}>{avgScore.toFixed(1)}</Text>
              <Text style={styles.statLabel}>Avg score</Text>
            </Pressable>
            <Pressable style={styles.statTile}>
              <Feather name="trending-up" size={18} color="#F5C45E" />
              <Text style={styles.statValue}>
                {Math.round(
                  (Object.values(stats).reduce(
                    (s, v) => s + v.accuracy,
                    0,
                  ) /
                    Math.max(1, Object.keys(stats).length)) *
                    100,
                ) || 0}
                %
              </Text>
              <Text style={styles.statLabel}>Accuracy</Text>
            </Pressable>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(500).duration(700)}>
          <SectionLabel ar="الحروف العربية" en="Letters being learned" />
          <View style={styles.letterStrip}>
            {ARABIC_LETTERS.map((l) => (
              <View key={l} style={styles.letterChip}>
                <Text style={styles.chipLetter}>{l}</Text>
                <Text style={styles.chipName}>{LETTER_NAMES[l]}</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
  },
  greetingAr: {
    fontFamily: "Amiri_700Bold",
    color: "#F5C45E",
    fontSize: 32,
    lineHeight: 40,
  },
  greetingEn: {
    fontFamily: "Inter_600SemiBold",
    color: "#FFF8E7",
    fontSize: 18,
    marginTop: 2,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    color: "rgba(255,248,231,0.6)",
    fontSize: 13,
    marginTop: 6,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 14 },
  cardTitleAr: {
    fontFamily: "NotoSansArabic_700Bold",
    color: "#FFF8E7",
    fontSize: 18,
  },
  cardSub: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.55)",
    fontSize: 12,
    marginTop: 2,
  },
  streakIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(245,196,94,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  streakNumWrap: { alignItems: "flex-end" },
  streakNum: {
    fontFamily: "Inter_700Bold",
    color: "#F5C45E",
    fontSize: 36,
    lineHeight: 38,
  },
  streakUnit: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.55)",
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  sessionHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  sessionStatus: {
    fontFamily: "Inter_600SemiBold",
    color: "#FFF8E7",
    fontSize: 15,
    marginTop: 2,
  },
  dot: { width: 12, height: 12, borderRadius: 6 },
  scoreRow: { flexDirection: "row", gap: 10, marginTop: 18 },
  scoreSlot: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 18,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  scoreLetter: {
    fontFamily: "NotoSansArabic_700Bold",
    color: "#FFF8E7",
    fontSize: 36,
  },
  scoreLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 14,
  },
  scoreText: {
    fontFamily: "Inter_700Bold",
    color: "#F5C45E",
    fontSize: 22,
  },
  scoreOf: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.55)",
    fontSize: 14,
  },
  sparkle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F5C45E",
    alignItems: "center",
    justifyContent: "center",
  },
  insightLoading: {
    fontFamily: "Inter_400Regular",
    color: "rgba(255,248,231,0.55)",
    fontSize: 14,
    marginTop: 14,
  },
  insightText: {
    fontFamily: "Inter_500Medium",
    color: "#FFF8E7",
    fontSize: 15,
    lineHeight: 22,
  },
  focusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 12,
    backgroundColor: "rgba(245,196,94,0.10)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(245,196,94,0.24)",
  },
  focusBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#F5C45E",
    alignItems: "center",
    justifyContent: "center",
  },
  focusLetter: {
    fontFamily: "NotoSansArabic_700Bold",
    color: "#1A0B2E",
    fontSize: 28,
  },
  focusTitle: {
    fontFamily: "Inter_600SemiBold",
    color: "#F5C45E",
    fontSize: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  focusReason: {
    fontFamily: "Inter_500Medium",
    color: "#FFF8E7",
    fontSize: 14,
    marginTop: 2,
  },
  encourage: {
    fontFamily: "Amiri_400Regular",
    fontStyle: "italic",
    color: "rgba(255,248,231,0.85)",
    fontSize: 15,
    lineHeight: 22,
  },
  statsGrid: { flexDirection: "row", gap: 10 },
  statTile: {
    flex: 1,
    backgroundColor: "rgba(255,248,231,0.06)",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(245,196,94,0.18)",
    padding: 14,
    gap: 6,
  },
  statValue: {
    fontFamily: "Inter_700Bold",
    color: "#FFF8E7",
    fontSize: 22,
  },
  statLabel: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.55)",
    fontSize: 11,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  letterStrip: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  letterChip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: "rgba(255,248,231,0.06)",
    borderWidth: 1,
    borderColor: "rgba(245,196,94,0.20)",
    borderRadius: 16,
    alignItems: "center",
    minWidth: 64,
  },
  chipLetter: {
    fontFamily: "NotoSansArabic_700Bold",
    color: "#FFF8E7",
    fontSize: 26,
    lineHeight: 32,
  },
  chipName: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.55)",
    fontSize: 11,
    marginTop: 2,
  },
});
