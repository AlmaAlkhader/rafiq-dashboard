import React from "react";
import { StyleSheet, Text, View } from "react-native";

export function SectionLabel({
  ar,
  en,
}: {
  ar?: string;
  en: string;
}) {
  return (
    <View style={styles.wrap}>
      {ar ? <Text style={styles.ar}>{ar}</Text> : null}
      <Text style={styles.en}>{en}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 12, gap: 2 },
  ar: {
    fontFamily: "Amiri_700Bold",
    color: "#F5C45E",
    fontSize: 22,
    textAlign: "left",
  },
  en: {
    fontFamily: "Inter_500Medium",
    color: "rgba(255,248,231,0.65)",
    fontSize: 12,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
});
