import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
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

import { GradientBackground } from "@/components/GradientBackground";
import { GlassCard } from "@/components/GlassCard";
import { useHistory } from "@/hooks/useRafiqData";
import { toArabicLetter, type SessionRecord } from "@/lib/types";

type Filter = "all" | "week" | "month";

function withinFilter(date: string, f: Filter): boolean {
  if (f === "all") return true;
  const d = new Date(date);
  const now = new Date();
  const diff = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
  if (f === "week") return diff <= 7;
  return diff <= 31;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function HistoryItem({
  session,
  index,
}: {
  session: SessionRecord;
  index: number;
}) {
  const [open, setOpen] = useState(false);
  const letters = Array.from(
    new Set(
      (session.letters ?? session.results.map((r) => String(r.letter))).map(
        (l) => toArabicLetter(l),
      ),
    ),
  ).filter(Boolean);

  const scoreColor =
    session.score >= 3 ? "#5BD4A0" : session.score >= 2 ? "#F5C45E" : "#FF6B6B";

  return (
    <Animated.View entering={FadeInUp.delay(index * 60).duration(500)}>
      <Pressable onPress={() => setOpen((v) => !v)}>
        <GlassCard>
          <View style={styles.itemHead}>
            <View style={styles.timeline}>
              <View style={[styles.dot, { backgroundColor: scoreColor }]} />
              <View style={styles.line} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemDate}>{formatDate(session.date)}</Text>
              <View style={styles.lettersRow}>
                {letters.slice(0, 6).map((l, i) => (
                  <View key={`${l}-${i}`} style={styles.letterPill}>
                    <Text style={styles.letterPillText}>{l}</Text>
                  </View>
                ))}
              </View>
            </View>
            <View style={styles.scoreBadge}>
              <Text style={[styles.scoreNum, { color: scoreColor }]}>
                {session.score}
              </Text>
              <Text style={styles.scoreOut}>/3</Text>
            </View>
            <Feather
              name={open ? "chevron-up" : "chevron-down"}
              size={18}
              color="rgba(255,248,231,0.6)"
              style={{ marginLeft: 8 }}
            />
          </View>

          {open ? (
            <View style={styles.details}>
              {session.results.length === 0 ? (
                <Text style={styles.detailText}>No detailed results.</Text>
              ) : (
                session.results.map((r, i) => (
                  <View key={i} style={styles.detailRow}>
                    <View style={styles.detailLetter}>
                      <Text style={styles.detailLetterText}>
                        {toArabicLetter(String(r.letter))}
                      </Text>
                    </View>
                    <Text style={styles.detailText}>
                      {r.correct ? "Correct" : "Wrong"} · Attempt {i + 1}
                    </Text>
                    <Feather
                      name={r.correct ? "check-circle" : "x-circle"}
                      size={18}
                      color={r.correct ? "#5BD4A0" : "#FF6B6B"}
                    />
                  </View>
                ))
              )}
              {typeof session.duration === "number" ? (
                <Text style={styles.duration}>
                  Duration: {Math.round(session.duration / 60)} min
                </Text>
              ) : null}
            </View>
          ) : null}
        </GlassCard>
      </Pressable>
    </Animated.View>
  );
}

export default function History() {
  const insets = useSafeAreaInsets();
  const history = useHistory();
  const [filter, setFilter] = useState<Filter>("all");
  const filtered = useMemo(
    () => history.filter((h) => withinFilter(h.date, filter)),
    [history, filter],
  );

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
          gap: 14,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(600)}>
          <Text style={styles.titleAr}>السجل</Text>
          <Text style={styles.titleEn}>Session history</Text>
        </Animated.View>

        <View style={styles.filterRow}>
          {(["all", "week", "month"] as Filter[]).map((f) => {
            const active = filter === f;
            return (
              <Pressable
                key={f}
                onPress={() => setFilter(f)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active
                      ? "#F5C45E"
                      : "rgba(255,248,231,0.06)",
                    borderColor: active
                      ? "#F5C45E"
                      : "rgba(245,196,94,0.18)",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: active ? "#1A0B2E" : "rgba(255,248,231,0.75)" },
                  ]}
                >
                  {f === "all"
                    ? "All time"
                    : f === "week"
                      ? "Past week"
                      : "Past month"}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {filtered.length === 0 ? (
          <GlassCard>
            <View style={styles.empty}>
              <Feather
                name="clock"
                size={28}
                color="rgba(255,248,231,0.45)"
              />
              <Text style={styles.emptyTitle}>No sessions yet</Text>
              <Text style={styles.emptyText}>
                Complete a session to see history.
              </Text>
            </View>
          </GlassCard>
        ) : (
          filtered.map((s, i) => (
            <HistoryItem key={s.date} session={s} index={i} />
          ))
        )}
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
  filterRow: { flexDirection: "row", gap: 8 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  filterText: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
  itemHead: { flexDirection: "row", alignItems: "center" },
  timeline: { alignItems: "center", marginRight: 12, alignSelf: "stretch" },
  dot: { width: 12, height: 12, borderRadius: 6 },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: "rgba(245,196,94,0.18)",
    marginTop: 4,
  },
  itemDate: {
    fontFamily: "Inter_700Bold",
    color: "#FFF8E7",
    fontSize: 16,
  },
  lettersRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
  letterPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: "rgba(245,196,94,0.14)",
    borderRadius: 10,
  },
  letterPillText: {
    fontFamily: "NotoSansArabic_700Bold",
    color: "#FFF8E7",
    fontSize: 16,
  },
  scoreBadge: {
    flexDirection: "row",
    alignItems: "baseline",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: "rgba(255,248,231,0.06)",
    borderWidth: 1,
    borderColor: "rgba(245,196,94,0.18)",
  },
  scoreNum: { fontFamily: "Inter_700Bold", fontSize: 22 },
  scoreOut: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.55)",
    fontSize: 12,
    marginLeft: 2,
  },
  details: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(245,196,94,0.16)",
    gap: 10,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  detailLetter: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(245,196,94,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  detailLetterText: {
    fontFamily: "NotoSansArabic_700Bold",
    color: "#FFF8E7",
    fontSize: 18,
  },
  detailText: {
    flex: 1,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.75)",
    fontSize: 13,
  },
  duration: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.55)",
    fontSize: 12,
    marginTop: 4,
  },
  empty: { alignItems: "center", gap: 8, paddingVertical: 16 },
  emptyTitle: {
    fontFamily: "Inter_700Bold",
    color: "#FFF8E7",
    fontSize: 16,
  },
  emptyText: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.55)",
    fontSize: 13,
    textAlign: "center",
  },
});
