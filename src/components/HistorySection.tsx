import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { QuoteRecord } from "../types";

export function HistorySection({
  title,
  items,
  emptyLabel,
  onSelect,
  onDelete,
}: {
  title: string;
  items: QuoteRecord[];
  emptyLabel: string;
  onSelect: (quote: QuoteRecord) => void;
  onDelete?: (quote: QuoteRecord) => void;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {items.length === 0 ? (
        <Text style={styles.emptyLabel}>{emptyLabel}</Text>
      ) : null}
      {items.map((item) => (
        <View key={`${item.source}-${item.id}`} style={styles.item}>
          <Pressable onPress={() => onSelect(item)} style={styles.itemBody}>
            <Text numberOfLines={2} style={styles.itemText}>
              "{item.text}"
            </Text>
            <Text style={styles.itemMeta}>{formatMeta(item)}</Text>
          </Pressable>
          {onDelete ? (
            <Pressable
              onPress={() => onDelete(item)}
              style={styles.deleteButton}
            >
              <Text style={styles.deleteLabel}>Delete</Text>
            </Pressable>
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    backgroundColor: "#fffcf6",
    padding: 18,
    gap: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#16261d",
  },
  emptyLabel: {
    color: "#617166",
    fontSize: 15,
  },
  item: {
    borderRadius: 18,
    padding: 14,
    backgroundColor: "#f4eddf",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  itemBody: {
    flex: 1,
    gap: 6,
  },
  itemText: {
    color: "#21372c",
    fontSize: 16,
    fontWeight: "700",
  },
  itemMeta: {
    color: "#68786e",
    fontSize: 13,
  },
  deleteButton: {
    marginLeft: 12,
    borderRadius: 999,
    backgroundColor: "#ead7cd",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  deleteLabel: {
    color: "#8a2f1d",
    fontSize: 13,
    fontWeight: "700",
  },
});

function formatMeta(item: QuoteRecord) {
  const parts = [];

  if (item.author) {
    parts.push(item.author);
  }

  parts.push(item.source);
  parts.push(item.deliveredOn);

  return parts.join(" • ");
}
