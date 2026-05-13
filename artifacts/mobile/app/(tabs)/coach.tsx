import { Feather } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";

import { GradientBackground } from "@/components/GradientBackground";
import { RafiqAvatar } from "@/components/RafiqAvatar";
import { streamCoach, type CoachMessage } from "@/lib/api";
import { useHistory, useSettings } from "@/hooks/useRafiqData";

const SUGGESTIONS = [
  "Is Ahmed ready for new letters?",
  "What should we focus on this week?",
  "Which letter is improving the most?",
  "How can we make practice more fun?",
];

interface UIMessage extends CoachMessage {
  id: string;
  streaming?: boolean;
}

export default function Coach() {
  const insets = useSafeAreaInsets();
  const settings = useSettings();
  const history = useHistory();
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<FlatList<UIMessage>>(null);

  const topPad =
    Platform.OS === "web" ? Math.max(insets.top, 67) + 8 : insets.top + 12;
  const bottomPad = Platform.OS === "web" ? 84 + 16 : insets.bottom + 84;

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    setInput("");
    setBusy(true);
    const userMsg: UIMessage = {
      id: `${Date.now()}-u`,
      role: "user",
      content: q,
    };
    const assistantId = `${Date.now()}-a`;
    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: assistantId, role: "assistant", content: "", streaming: true },
    ]);

    try {
      const priorForApi: CoachMessage[] = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));
      await streamCoach(
        {
          question: q,
          childName: settings.childName,
          history: history.slice(0, 30),
          messages: priorForApi,
        },
        (chunk) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: m.content + chunk } : m,
            ),
          );
        },
      );
    } catch (e) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content:
                  "Sorry, I couldn't reach the coach right now. Please try again.",
              }
            : m,
        ),
      );
    } finally {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, streaming: false } : m,
        ),
      );
      setBusy(false);
    }
  };

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
    }
  }, [messages]);

  return (
    <GradientBackground>
      <KeyboardAvoidingView
        behavior="padding"
        style={{ flex: 1 }}
        keyboardVerticalOffset={0}
      >
        <View style={[styles.header, { paddingTop: topPad }]}>
          <RafiqAvatar size={48} />
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={styles.titleAr}>مدرب رفيق</Text>
            <Text style={styles.titleEn}>Ask anything about your child</Text>
          </View>
        </View>

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{
            paddingHorizontal: 18,
            paddingBottom: bottomPad + 80,
            paddingTop: 8,
            gap: 10,
          }}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <Animated.View
              entering={FadeInUp.duration(600)}
              style={styles.empty}
            >
              <Text style={styles.emptyAr}>كيف يمكنني المساعدة؟</Text>
              <Text style={styles.emptyEn}>
                Ask about progress, struggles, or what to practice next.
              </Text>
              <View style={styles.suggestions}>
                {SUGGESTIONS.map((s) => (
                  <Pressable
                    key={s}
                    onPress={() => send(s)}
                    style={styles.suggestion}
                  >
                    <Feather name="message-square" size={14} color="#F5C45E" />
                    <Text style={styles.suggestionText}>{s}</Text>
                  </Pressable>
                ))}
              </View>
            </Animated.View>
          }
          renderItem={({ item }) => (
            <Animated.View
              entering={FadeInDown.duration(300)}
              style={[
                styles.bubbleWrap,
                { alignSelf: item.role === "user" ? "flex-end" : "flex-start" },
              ]}
            >
              <View
                style={[
                  styles.bubble,
                  item.role === "user"
                    ? styles.bubbleUser
                    : styles.bubbleAssistant,
                ]}
              >
                <Text
                  style={
                    item.role === "user"
                      ? styles.bubbleUserText
                      : styles.bubbleAssistantText
                  }
                >
                  {item.content}
                  {item.streaming ? (
                    <Text style={styles.cursor}>▍</Text>
                  ) : null}
                </Text>
              </View>
            </Animated.View>
          )}
        />

        <View
          style={[
            styles.inputWrap,
            {
              paddingBottom: Platform.OS === "web" ? 90 : insets.bottom + 84,
            },
          ]}
        >
          <View style={styles.inputBar}>
            <TextInput
              style={styles.input}
              placeholder="Message Rafiq Coach…"
              placeholderTextColor="rgba(255,248,231,0.45)"
              value={input}
              onChangeText={setInput}
              onSubmitEditing={() => send(input)}
              returnKeyType="send"
              editable={!busy}
            />
            <Pressable
              onPress={() => send(input)}
              disabled={busy || !input.trim()}
              style={[
                styles.sendBtn,
                {
                  opacity: busy || !input.trim() ? 0.5 : 1,
                },
              ]}
            >
              <Feather name="arrow-up" size={20} color="#1A0B2E" />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  titleAr: {
    fontFamily: "Amiri_700Bold",
    color: "#F5C45E",
    fontSize: 24,
  },
  titleEn: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.6)",
    fontSize: 12,
    marginTop: 2,
  },
  empty: { padding: 12, gap: 12 },
  emptyAr: {
    fontFamily: "Amiri_700Bold",
    color: "#FFF8E7",
    fontSize: 28,
    marginTop: 32,
  },
  emptyEn: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.6)",
    fontSize: 14,
  },
  suggestions: { marginTop: 12, gap: 8 },
  suggestion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: "rgba(255,248,231,0.06)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(245,196,94,0.20)",
  },
  suggestionText: {
    fontFamily: "Inter_500Medium",
    color: "#FFF8E7",
    fontSize: 13,
  },
  bubbleWrap: { maxWidth: "85%" },
  bubble: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleUser: {
    backgroundColor: "#F5C45E",
    borderBottomRightRadius: 4,
  },
  bubbleAssistant: {
    backgroundColor: "rgba(255,248,231,0.08)",
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: "rgba(245,196,94,0.20)",
  },
  bubbleUserText: {
    fontFamily: "Inter_500Medium",
    color: "#1A0B2E",
    fontSize: 15,
    lineHeight: 21,
  },
  bubbleAssistantText: {
    fontFamily: "Inter_400Regular",
    color: "#FFF8E7",
    fontSize: 15,
    lineHeight: 22,
  },
  cursor: { color: "#F5C45E" },
  inputWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(26,11,46,0.92)",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(245,196,94,0.28)",
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    gap: 8,
  },
  input: {
    flex: 1,
    color: "#FFF8E7",
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    paddingVertical: 8,
    minHeight: 36,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F5C45E",
    alignItems: "center",
    justifyContent: "center",
  },
});
