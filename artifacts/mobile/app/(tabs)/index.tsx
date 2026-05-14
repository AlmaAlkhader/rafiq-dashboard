import { Feather } from "@expo/vector-icons";
import React, { useEffect, useMemo } from "react";
import {
  ActivityIndicator,
  Platform,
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

import { ConnectionDot } from "@/components/ConnectionDot";
import { GradientBackground } from "@/components/GradientBackground";
import { GlassCard } from "@/components/GlassCard";
import { RafiqAvatar } from "@/components/RafiqAvatar";
import { SectionLabel } from "@/components/Section";
import { fetchInsights } from "@/lib/api";
import {
  computeStreak,
  letterStats,
  useCurrentSession,
  useHistory,
  useSettings,
} from "@/hooks/useRafiqData";
import {
  ARABIC_LETTERS,
  LETTER_NAMES,
  toArabicLetter,
  type SessionResult,
} from "@/lib/types";

function ResultIcon({ status }: { status: string | undefined }) {
  if (status === "correct")
    return <Feather name="check-circle" size={18} color="#5BD4A0" />;
  if (status === "wrong")
    return <Feather name="x-circle" size={18} color="#FF6B6B" />;
  if (status === "pending")
    return <ActivityIndicator size="small" color="#F5C45E" />;
  return <Feather name="circle" size={18} color="rgba(255,248,231,0.4)" />;
}

function SlotIcon({
  result,
  filled,
}: {
  result: SessionResult | undefined;
  filled: boolean;
}) {
  if (result?.letter) {
    return (
      <View style={{ alignItems: "center", gap: 6 }}>
        <Text style={styles.scoreLetter}>{toArabicLetter(result.letter)}</Text>
        <Feather
          name={result.correct ? "check" : "x"}
          size={14}
          color={result.correct ? "#5BD4A0" : "#FF6B6B"}
        />
      </View>
    );
  }
  if (filled) {
    return <Feather name="check" size={20} color="#F5C45E" />;
  }
  return <Feather name="circle" size={20} color="rgba(255,248,231,0.4)" />;
}

export default function Home() {
  const insets = useSafeAreaInsets();
  const settings = useSettings();
  const history = useHistory();
  const { session, score, results, summary, calling } = useCurrentSession();
  const streak = computeStreak(history);
  const stats = useMemo(
    () => letterStats(history, results),
    [history, results],
  );
  const sessionCount = history.length;
  useEffect(() => {
    console.log("[home] session count from /history keys:", sessionCount);
  }, [sessionCount]);

  const childName = settings.childName ?? "your child";
  const sessionLoaded = session !== null && typeof session === "object";
  const rawStatus = String(session?.status ?? "");
  const rawLetter = String(session?.letter ?? "").trim();
  const rawResultVal = session?.result;
  const rawResult: string =
    rawResultVal === true
      ? "correct"
      : rawResultVal === false
        ? "wrong"
        : typeof rawResultVal === "string"
          ? rawResultVal
          : "";
  // Only declare idle when /session/current is actually loaded AND all three
  // fields explicitly indicate idle. Never reset on partial/missing data.
  const isIdle =
    sessionLoaded &&
    rawStatus === "idle" &&
    rawLetter === "" &&
    rawResult === "idle";

  const avgScore = useMemo(() => {
    if (history.length === 0) return isIdle ? 0 : (summary?.score ?? 0);
    return (
      history.reduce((s, h) => s + (h.score ?? 0), 0) / history.length
    );
  }, [history, summary?.score, isIdle]);
  const currentLetter = isIdle ? "" : toArabicLetter(rawLetter);
  const currentStatus = isIdle ? "idle" : rawStatus;
  const currentResult = isIdle ? "idle" : rawResult;
  const liveScore = isIdle ? 0 : (score ?? summary?.score ?? 0);
  const totalSlots = summary?.total ?? 3;
  const liveResults = isIdle ? [] : results;

  const resultsKey = useMemo(
    () =>
      liveResults.map((r) => `${r.letter}:${r.correct ? 1 : 0}`).join("|"),
    [liveResults],
  );
  const insightsQuery = useQuery({
    queryKey: ["insights", childName, history.length, resultsKey],
    queryFn: () =>
      fetchInsights({
        childName: settings.childName,
        history:
          history.length > 0
            ? history.slice(0, 14)
            : [
                {
                  date: new Date().toISOString().slice(0, 10),
                  score: liveScore,
                  results: liveResults,
                },
              ],
      }),
    enabled: !isIdle && (history.length > 0 || liveResults.length > 0),
    staleTime: 0,
    gcTime: 0,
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
            <View style={styles.heroTopRow}>
              <Text style={styles.greetingEn}>Hello, Parent</Text>
              <ConnectionDot withLabel />
            </View>
            <Text style={styles.greetingAr}>{childName}'s Progress</Text>
            {settings.schedule ? (
              <Text style={styles.subtitle}>
                Daily practice at {settings.schedule}
              </Text>
            ) : null}
          </View>
          <RafiqAvatar size={64} />
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(80).duration(700)}>
          <GlassCard>
            <View style={styles.sessionHeader}>
              <View style={{ flex: 1 }}>
                <SectionLabel ar="جلسة الآن" en="Live session" />
                <Text style={styles.sessionStatus}>
                  {currentStatus === "listening"
                    ? "Rafiq is listening…"
                    : currentStatus === "active"
                      ? "Live now with Rafiq"
                      : currentStatus === "completed"
                        ? "Session complete"
                        : "Waiting to start"}
                </Text>
                {calling ? (
                  <Text style={styles.callingTag}>Calling: {calling}</Text>
                ) : null}
              </View>
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      currentStatus === "listening" ||
                      currentStatus === "active"
                        ? "#5BD4A0"
                        : currentStatus === "completed"
                          ? "#F5C45E"
                          : "rgba(255,248,231,0.25)",
                  },
                ]}
              />
            </View>

            {isIdle ? (
              <View style={styles.idleBox}>
                <Feather name="moon" size={22} color="rgba(255,248,231,0.55)" />
                <Text style={styles.idleTitle}>No active session</Text>
                <Text style={styles.idleHint}>
                  {settings.schedule
                    ? `Rafiq will start the next session at ${settings.schedule}.`
                    : "Rafiq will start the next session shortly."}
                </Text>
              </View>
            ) : currentLetter ? (
              <View style={styles.currentLetterBox}>
                <View style={styles.currentLetterCircle}>
                  <Text style={styles.currentLetterText}>{currentLetter}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 16 }}>
                  <Text style={styles.currentLetterLabel}>Current letter</Text>
                  <View style={styles.resultRow}>
                    <ResultIcon status={currentResult} />
                    <Text
                      style={[
                        styles.resultText,
                        {
                          color:
                            currentResult === "correct"
                              ? "#5BD4A0"
                              : currentResult === "wrong"
                                ? "#FF6B6B"
                                : "#F5C45E",
                        },
                      ]}
                    >
                      {currentResult}
                    </Text>
                  </View>
                </View>
              </View>
            ) : null}

            {isIdle ? null : (
            <View style={styles.scoreRow}>
              {Array.from({ length: totalSlots }).map((_, i) => {
                const r = liveResults[i];
                const filled = i < liveScore;
                return (
                  <View
                    key={i}
                    style={[
                      styles.scoreSlot,
                      {
                        backgroundColor:
                          r?.correct === false
                            ? "rgba(255,107,107,0.18)"
                            : filled || r?.correct
                              ? "rgba(245,196,94,0.22)"
                              : "rgba(255,248,231,0.06)",
                        borderColor:
                          r?.correct === false
                            ? "#FF6B6B"
                            : filled || r?.correct
                              ? "#F5C45E"
                              : "rgba(255,248,231,0.18)",
                      },
                    ]}
                  >
                    <SlotIcon result={r} filled={filled} />
                  </View>
                );
              })}
            </View>
            )}

            {isIdle ? null : (
            <View style={styles.scoreLabelRow}>
              <Text style={styles.cardSub}>Live score</Text>
              <Text style={styles.scoreText}>
                {liveScore}
                <Text style={styles.scoreOf}> / {totalSlots}</Text>
              </Text>
            </View>
            )}
            {!isIdle && summary?.complete ? (
              <Text style={styles.completeTag}>
                Session complete · {summary.score}/{summary.total}
              </Text>
            ) : null}
          </GlassCard>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(160).duration(700)}>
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

        <Animated.View entering={FadeInUp.delay(240).duration(700)}>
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
                {insightsQuery.data.encouragement ? (
                  <Text style={styles.encourage}>
                    {insightsQuery.data.encouragement}
                  </Text>
                ) : null}
              </View>
            ) : (
              <Text style={styles.insightLoading}>
                Insights will appear once a session is in progress.
              </Text>
            )}
          </GlassCard>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(320).duration(700)}>
          <SectionLabel ar="إحصائيات سريعة" en="Quick stats" />
          <View style={styles.statsGrid}>
            <View style={styles.statTile}>
              <Feather name="layers" size={18} color="#F5C45E" />
              <Text style={styles.statValue}>{sessionCount}</Text>
              <Text style={styles.statLabel}>Sessions</Text>
            </View>
            <View style={styles.statTile}>
              <Feather name="award" size={18} color="#F5C45E" />
              <Text style={styles.statValue}>{avgScore.toFixed(1)}</Text>
              <Text style={styles.statLabel}>Avg score</Text>
            </View>
            <View style={styles.statTile}>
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
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(400).duration(700)}>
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
  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  greetingAr: {
    fontFamily: "Amiri_700Bold",
    color: "#F5C45E",
    fontSize: 28,
    lineHeight: 36,
    marginTop: 6,
  },
  greetingEn: {
    fontFamily: "Inter_600SemiBold",
    color: "#FFF8E7",
    fontSize: 14,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.7)",
    fontSize: 13,
    marginTop: 4,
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
  callingTag: {
    fontFamily: "Inter_500Medium",
    color: "rgba(245,196,94,0.85)",
    fontSize: 11,
    marginTop: 4,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  dot: { width: 12, height: 12, borderRadius: 6 },
  currentLetterBox: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    backgroundColor: "rgba(245,196,94,0.10)",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(245,196,94,0.28)",
  },
  currentLetterCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#F5C45E",
    alignItems: "center",
    justifyContent: "center",
  },
  currentLetterText: {
    fontFamily: "NotoSansArabic_700Bold",
    color: "#1A0B2E",
    fontSize: 36,
  },
  currentLetterLabel: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.55)",
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 6,
  },
  resultText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    textTransform: "capitalize",
  },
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
    fontSize: 32,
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
  idleBox: {
    marginTop: 16,
    padding: 18,
    backgroundColor: "rgba(255,248,231,0.04)",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(245,196,94,0.16)",
    alignItems: "center",
    gap: 8,
  },
  idleTitle: {
    fontFamily: "Inter_700Bold",
    color: "#FFF8E7",
    fontSize: 16,
  },
  idleHint: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.6)",
    fontSize: 13,
    textAlign: "center",
  },
  completeTag: {
    fontFamily: "Inter_600SemiBold",
    color: "#5BD4A0",
    fontSize: 13,
    marginTop: 10,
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
