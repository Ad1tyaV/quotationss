import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { QuoteRecord } from "../types";

export function QuoteCard({
  title,
  quote,
  emptyLabel,
  onUse,
}: {
  title: string;
  quote: QuoteRecord | null;
  emptyLabel: string;
  onUse: (quote: QuoteRecord) => void;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {!quote ? (
        <Text style={styles.emptyLabel}>{emptyLabel}</Text>
      ) : (
        <>
          <Text style={styles.quoteText}>"{quote.text}"</Text>
          {quote.author ? (
            <Text style={styles.author}>{quote.author}</Text>
          ) : null}
          <Text style={styles.meta}>
            {quote.source === "library" ? "Library" : "Authored"} on{" "}
            {quote.deliveredOn}
          </Text>
          <Pressable onPress={() => onUse(quote)} style={styles.action}>
            <Text style={styles.actionLabel}>Use in story maker</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    backgroundColor: "#fffaf0",
    padding: 18,
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#192620",
  },
  quoteText: {
    fontSize: 28,
    lineHeight: 36,
    color: "#1d3b2f",
    fontWeight: "700",
  },
  author: {
    color: "#bf5f36",
    fontWeight: "700",
    fontSize: 16,
  },
  meta: {
    color: "#617166",
    fontSize: 14,
  },
  emptyLabel: {
    color: "#617166",
    fontSize: 16,
  },
  action: {
    alignSelf: "flex-start",
    borderRadius: 999,
    backgroundColor: "#efe4ce",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  actionLabel: {
    color: "#1d3b2f",
    fontWeight: "700",
  },
});
