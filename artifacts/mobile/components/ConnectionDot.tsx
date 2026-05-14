import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useFirebaseConnection } from "@/hooks/useRafiqData";

export function ConnectionDot({ withLabel = false }: { withLabel?: boolean }) {
  const connected = useFirebaseConnection();
  const color = connected ? "#5BD4A0" : "#FF6B6B";
  return (
    <View style={styles.row}>
      <View
        style={[styles.dot, { backgroundColor: color, shadowColor: color }]}
      />
      {withLabel ? (
        <Text style={[styles.label, { color }]}>
          {connected ? "Live" : "Offline"}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    shadowOpacity: 0.9,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  label: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
});
