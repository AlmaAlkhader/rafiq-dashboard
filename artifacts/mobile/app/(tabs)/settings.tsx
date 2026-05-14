import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GradientBackground } from "@/components/GradientBackground";
import { GlassCard } from "@/components/GlassCard";
import { RafiqAvatar } from "@/components/RafiqAvatar";
import { writeAt } from "@/lib/firebase";
import { useSettings } from "@/hooks/useRafiqData";

const HOURS = Array.from({ length: 14 }, (_, i) => i + 7); // 07-20
const MINUTES = [0, 15, 30, 45];

function formatTime(h: number, m: number): string {
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

type TimeChipProps = {
  value: number;
  active: boolean;
  label: string;
  onSelect: (v: number) => void;
};

const TimeChip = React.memo(function TimeChip({
  value,
  active,
  label,
  onSelect,
}: TimeChipProps) {
  return (
    <Pressable
      onPress={() => onSelect(value)}
      style={active ? styles.pickerChipActive : styles.pickerChipIdle}
    >
      <Text style={active ? styles.pickerTextActive : styles.pickerTextIdle}>
        {label}
      </Text>
    </Pressable>
  );
});

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const settings = useSettings();
  const [name, setName] = useState("");
  const [hour, setHour] = useState(17);
  const [minute, setMinute] = useState(0);
  const [lang, setLang] = useState<"ar" | "en">("en");
  const [savedTick, setSavedTick] = useState(false);
  const [scheduleTick, setScheduleTick] = useState(false);
  const scheduleHydratedRef = React.useRef(false);

  // Hydrate name/language whenever they arrive from Firebase.
  useEffect(() => {
    if (settings.childName !== undefined) setName(settings.childName ?? "");
    if (settings.language) setLang(settings.language);
  }, [settings.childName, settings.language]);

  // Hydrate the schedule ONCE from Firebase so subsequent echoes don't fight
  // the user's taps. After hydration, the local state is the source of truth
  // and the autosave effect pushes changes back up.
  useEffect(() => {
    if (scheduleHydratedRef.current) return;
    if (!settings.schedule) return;
    const [h, m] = settings.schedule.split(":").map((x) => Number(x));
    if (!isNaN(h)) setHour(h);
    if (!isNaN(m)) setMinute(m);
    scheduleHydratedRef.current = true;
  }, [settings.schedule]);

  // Auto-save schedule to /settings/schedule when the parent changes it.
  // Debounced so rapid taps on hour/minute chips coalesce into one write.
  useEffect(() => {
    if (!scheduleHydratedRef.current) return;
    const value = formatTime(hour, minute);
    if (value === settings.schedule) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        await writeAt("settings/schedule", value);
        console.log("[settings] /settings/schedule →", value);
        if (cancelled) return;
        setScheduleTick(true);
        setTimeout(() => setScheduleTick(false), 1200);
      } catch (e) {
        console.error("[settings] schedule write failed", e);
      }
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [hour, minute, settings.schedule]);

  const save = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    await Promise.all([
      writeAt("settings/childName", name || null),
      writeAt("settings/schedule", formatTime(hour, minute)),
      writeAt("settings/language", lang),
    ]);
    setSavedTick(true);
    setTimeout(() => setSavedTick(false), 1800);
  };

  const topPad =
    Platform.OS === "web" ? Math.max(insets.top, 67) + 8 : insets.top + 8;
  const bottomPad =
    Platform.OS === "web" ? 84 + 24 : insets.bottom + 84;

  const greetingPreview =
    lang === "ar"
      ? `حان وقت التعلم${name ? ` يا ${name}` : ""}! هيا نمارس الحروف معاً.`
      : `Hi${name ? ` ${name}` : ""}! It's time to practice. Let's learn together!`;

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
          <Text style={styles.titleAr}>الإعدادات</Text>
          <Text style={styles.titleEn}>Settings</Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(80).duration(700)}>
          <GlassCard>
            <Text style={styles.fieldLabel}>Child's name</Text>
            <View style={styles.inputBox}>
              <Feather name="user" size={16} color="#F5C45E" />
              <TextInput
                style={styles.input}
                placeholder="e.g. Ahmed"
                placeholderTextColor="rgba(255,248,231,0.4)"
                value={name}
                onChangeText={setName}
              />
            </View>
          </GlassCard>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(140).duration(700)}>
          <GlassCard>
            <Text style={styles.fieldLabel}>Daily practice time</Text>
            <Text style={styles.fieldHint}>
              When should Rafiq call your child?
            </Text>

            <View style={styles.timeShow}>
              <Text style={styles.timeText}>{formatTime(hour, minute)}</Text>
              {scheduleTick ? (
                <View style={styles.savedBadge}>
                  <Feather name="check" size={12} color="#5BD4A0" />
                  <Text style={styles.savedBadgeText}>Saved</Text>
                </View>
              ) : null}
            </View>

            <Text style={styles.subLabel}>Hour</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.pickerRow}
            >
              {HOURS.map((h) => (
                <TimeChip
                  key={h}
                  value={h}
                  active={h === hour}
                  label={String(h).padStart(2, "0")}
                  onSelect={setHour}
                />
              ))}
            </ScrollView>

            <Text style={styles.subLabel}>Minute</Text>
            <View style={styles.pickerRow}>
              {MINUTES.map((m) => (
                <TimeChip
                  key={m}
                  value={m}
                  active={m === minute}
                  label={`:${String(m).padStart(2, "0")}`}
                  onSelect={setMinute}
                />
              ))}
            </View>
          </GlassCard>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(200).duration(700)}>
          <GlassCard>
            <Text style={styles.fieldLabel}>Interface language</Text>
            <View style={styles.langRow}>
              {(["en", "ar"] as const).map((l) => {
                const active = lang === l;
                return (
                  <Pressable
                    key={l}
                    onPress={() => setLang(l)}
                    style={[
                      styles.langBtn,
                      {
                        backgroundColor: active
                          ? "#F5C45E"
                          : "rgba(255,248,231,0.06)",
                        borderColor: active
                          ? "#F5C45E"
                          : "rgba(245,196,94,0.20)",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.langText,
                        { color: active ? "#1A0B2E" : "#FFF8E7" },
                      ]}
                    >
                      {l === "en" ? "English" : "العربية"}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </GlassCard>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(260).duration(700)}>
          <GlassCard>
            <View style={styles.previewHead}>
              <RafiqAvatar size={42} />
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={styles.fieldLabel}>Notification preview</Text>
                <Text style={styles.fieldHint}>
                  This is what Rafiq will say
                </Text>
              </View>
            </View>
            <View style={styles.previewBubble}>
              <Text
                style={[
                  styles.previewText,
                  lang === "ar" && {
                    fontFamily: "Amiri_700Bold",
                    fontSize: 18,
                    textAlign: "right",
                  },
                ]}
              >
                {greetingPreview}
              </Text>
            </View>
          </GlassCard>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(320).duration(700)}>
          <GlassCard>
            <View style={styles.installHead}>
              <View style={styles.installIcon}>
                <Feather name="smartphone" size={18} color="#F5C45E" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.fieldLabel}>Install on your phone</Text>
                <Text style={styles.fieldHint}>
                  Add Rafiq to your Home Screen for one-tap access
                </Text>
              </View>
            </View>
            <View style={styles.installStep}>
              <View style={styles.installDot}>
                <Text style={styles.installDotText}>1</Text>
              </View>
              <Text style={styles.installText}>
                <Text style={styles.installBold}>iPhone:</Text> open this page in
                Safari, tap the Share button, then choose{" "}
                <Text style={styles.installBold}>Add to Home Screen</Text>.
              </Text>
            </View>
            <View style={styles.installStep}>
              <View style={styles.installDot}>
                <Text style={styles.installDotText}>2</Text>
              </View>
              <Text style={styles.installText}>
                <Text style={styles.installBold}>Android:</Text> open this page
                in Chrome, tap the menu (⋮), then{" "}
                <Text style={styles.installBold}>Install app</Text> or{" "}
                <Text style={styles.installBold}>Add to Home Screen</Text>.
              </Text>
            </View>
          </GlassCard>
        </Animated.View>

        <Pressable onPress={save} style={styles.saveBtn}>
          <Feather
            name={savedTick ? "check" : "save"}
            size={18}
            color="#1A0B2E"
          />
          <Text style={styles.saveText}>
            {savedTick ? "Saved" : "Save changes"}
          </Text>
        </Pressable>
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
  fieldLabel: {
    fontFamily: "Inter_700Bold",
    color: "#FFF8E7",
    fontSize: 15,
  },
  fieldHint: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.55)",
    fontSize: 12,
    marginTop: 2,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(255,248,231,0.06)",
    borderWidth: 1,
    borderColor: "rgba(245,196,94,0.20)",
    borderRadius: 14,
    paddingHorizontal: 14,
    marginTop: 12,
  },
  input: {
    flex: 1,
    color: "#FFF8E7",
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    paddingVertical: 12,
  },
  timeShow: {
    marginTop: 12,
    backgroundColor: "rgba(245,196,94,0.10)",
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(245,196,94,0.28)",
  },
  timeText: {
    fontFamily: "Inter_700Bold",
    color: "#F5C45E",
    fontSize: 44,
    letterSpacing: 2,
  },
  savedBadge: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: "rgba(91,212,160,0.16)",
  },
  savedBadgeText: {
    fontFamily: "Inter_700Bold",
    color: "#5BD4A0",
    fontSize: 11,
    letterSpacing: 0.5,
  },
  subLabel: {
    fontFamily: "Inter_600SemiBold",
    color: "rgba(255,248,231,0.6)",
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginTop: 14,
    marginBottom: 8,
  },
  pickerRow: { flexDirection: "row", gap: 8, paddingRight: 8 },
  pickerChipIdle: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: "rgba(255,248,231,0.06)",
    borderColor: "rgba(245,196,94,0.18)",
  },
  pickerChipActive: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: "#F5C45E",
    borderColor: "#F5C45E",
  },
  pickerTextIdle: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    color: "#FFF8E7",
  },
  pickerTextActive: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    color: "#1A0B2E",
  },
  installHead: { flexDirection: "row", alignItems: "center" },
  installIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(245,196,94,0.12)",
    borderWidth: 1,
    borderColor: "rgba(245,196,94,0.28)",
    alignItems: "center",
    justifyContent: "center",
  },
  installStep: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 14,
  },
  installDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#F5C45E",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  installDotText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    color: "#1A0B2E",
  },
  installText: {
    flex: 1,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.85)",
    fontSize: 13,
    lineHeight: 19,
  },
  installBold: {
    fontFamily: "Inter_700Bold",
    color: "#FFF8E7",
  },
  langRow: { flexDirection: "row", gap: 10, marginTop: 12 },
  langBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
  },
  langText: { fontFamily: "Inter_700Bold", fontSize: 14 },
  previewHead: { flexDirection: "row", alignItems: "center" },
  previewBubble: {
    marginTop: 14,
    backgroundColor: "rgba(255,248,231,0.06)",
    borderWidth: 1,
    borderColor: "rgba(245,196,94,0.20)",
    borderRadius: 14,
    padding: 14,
  },
  previewText: {
    fontFamily: "Inter_500Medium",
    color: "#FFF8E7",
    fontSize: 15,
    lineHeight: 22,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#F5C45E",
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 4,
  },
  saveText: {
    fontFamily: "Inter_700Bold",
    color: "#1A0B2E",
    fontSize: 16,
  },
});
