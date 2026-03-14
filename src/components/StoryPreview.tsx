import React from "react";
import { ImageBackground, StyleSheet, Text, View } from "react-native";
import type { ImageSourcePropType } from "react-native";

import type { QuoteRecord } from "../types";

export type StoryTheme = {
  backgroundColor: string;
  textColor: string;
  showAuthor: boolean;
  showQuoteMarks: boolean;
  showFooter: boolean;
  template:
    | "classic"
    | "spotlight"
    | "reminder"
    | "poster"
    | "editorial"
    | "frame"
    | "pillar"
    | "corner"
    | "longform"
    | "twoTone"
    | "vibrant"
    | "signature"
    | "summer"
    | "winter"
    | "rain"
    | "romance"
    | "celebration";
  fontFamily?: string;
  isBold: boolean;
  textSize: "small" | "regular" | "large";
  accentColor: string;
};

type StorySocialHandle = {
  platform: "instagram" | "facebook" | "x";
  prefix: "IG" | "FB" | "X";
  label: string;
};

export function StoryPreview({
  quote,
  theme,
  backgroundImage,
  socialHandles = [],
  exportMode = false,
}: {
  quote: QuoteRecord | null;
  theme: StoryTheme;
  backgroundImage?: ImageSourcePropType;
  socialHandles?: StorySocialHandle[];
  exportMode?: boolean;
}) {
  const renderedQuote = quote
    ? quote.text
    : "Select or create a quote to preview your story.";
  const quoteColor = theme.textColor;
  const author = quote?.author?.trim() || null;
  const hasMetaFooter = theme.showFooter || socialHandles.length > 0;
  const overlayAlpha = getBackgroundOverlayAlpha(theme.template);
  const useImageEffects = !exportMode || !backgroundImage;

  return (
    <View
      style={[
        styles.canvas,
        exportMode ? styles.canvasExport : styles.canvasPreview,
        { backgroundColor: theme.backgroundColor },
      ]}
    >
      {backgroundImage ? (
        <ImageBackground
          source={backgroundImage}
          style={styles.backgroundImage}
          imageStyle={styles.backgroundImageStyle}
        />
      ) : null}
      {backgroundImage && useImageEffects ? (
        <View
          style={[
            styles.backgroundOverlay,
            { backgroundColor: hexToRgba(theme.backgroundColor, overlayAlpha) },
          ]}
        />
      ) : null}
      {useImageEffects ? <View style={styles.glow} /> : null}
      {theme.template === "spotlight" ? (
        <View style={styles.spotlightOrb} />
      ) : null}
      {theme.template === "reminder" ? (
        <>
          <Text
            style={[styles.reminderGlyph, { color: quoteColor }]}
          >{`\u201C\u201D`}</Text>
          <View
            style={[styles.reminderDivider, { backgroundColor: quoteColor }]}
          />
        </>
      ) : null}
      {theme.template === "poster" ? (
        <>
          <View
            style={[
              styles.posterStripe,
              styles.posterStripeTop,
              { backgroundColor: theme.textColor },
            ]}
          />
          <View
            style={[
              styles.posterStripe,
              styles.posterStripeBottom,
              { backgroundColor: theme.textColor },
            ]}
          />
        </>
      ) : null}
      {theme.template === "frame" ? (
        <View style={[styles.frameBorder, { borderColor: theme.textColor }]} />
      ) : null}
      {theme.template === "pillar" ? (
        <>
          <View
            style={[
              styles.pillarBar,
              styles.pillarBarLeft,
              { backgroundColor: theme.textColor },
            ]}
          />
          <View
            style={[
              styles.pillarBar,
              styles.pillarBarRight,
              { backgroundColor: theme.textColor },
            ]}
          />
        </>
      ) : null}
      {theme.template === "corner" ? (
        <>
          <View
            style={[
              styles.cornerAccent,
              styles.cornerTopLeft,
              { borderColor: theme.textColor },
            ]}
          />
          <View
            style={[
              styles.cornerAccent,
              styles.cornerBottomRight,
              { borderColor: theme.textColor },
            ]}
          />
        </>
      ) : null}
      {theme.template === "longform" ? (
        <>
          <Text
            style={[styles.longformQuoteGlyph, { color: quoteColor }]}
          >{`\u201C\u201D`}</Text>
          <View
            style={[styles.longformDivider, { backgroundColor: quoteColor }]}
          />
        </>
      ) : null}
      {theme.template === "twoTone" ? (
        <>
          <View
            style={[styles.twoToneTop, { backgroundColor: theme.accentColor }]}
          />
          <View
            style={[
              styles.twoToneDiagonal,
              { backgroundColor: theme.accentColor },
            ]}
          />
        </>
      ) : null}
      {theme.template === "vibrant" ? (
        <View
          style={[
            styles.vibrantOverlay,
            { backgroundColor: hexToRgba(theme.accentColor, 0.16) },
          ]}
        />
      ) : null}
      {theme.template === "signature" ? (
        <View
          style={[
            styles.signatureUnderline,
            { backgroundColor: theme.textColor },
          ]}
        />
      ) : null}
      {theme.template === "summer" ? null : null}
      {theme.template === "winter" ? null : null}
      {theme.template === "rain" ? null : null}
      {theme.template === "romance" ? (
        <>
          <Text
            style={[
              styles.romanceHeart,
              styles.romanceHeartLeft,
              { color: hexToRgba(quoteColor, 0.1) },
            ]}
          >
            {`\u2665`}
          </Text>
          <Text
            style={[
              styles.romanceHeart,
              styles.romanceHeartRight,
              { color: hexToRgba(theme.accentColor, 0.11) },
            ]}
          >
            {`\u2665`}
          </Text>
        </>
      ) : null}
      {theme.template === "celebration" ? null : null}
      <View style={[styles.content, contentStyleByTemplate[theme.template]]}>
        <Text
          numberOfLines={theme.template === "longform" ? 7 : undefined}
          ellipsizeMode="tail"
          style={[
            styles.quoteText,
            quoteStyleByTemplate[theme.template],
            quoteSizeStyleByScale[theme.textSize],
            {
              color: quoteColor,
              fontFamily: theme.fontFamily,
              fontWeight: theme.isBold ? "800" : "500",
            },
          ]}
        >
          {theme.showQuoteMarks && quote ? (
            <Text
              style={[styles.quoteMark, { color: quoteColor }]}
            >{`\u201C`}</Text>
          ) : null}
          {renderedQuote}
          {theme.showQuoteMarks && quote ? (
            <Text
              style={[styles.quoteMark, { color: quoteColor }]}
            >{`\u201D`}</Text>
          ) : null}
        </Text>
        {theme.showAuthor && author ? (
          <Text
            style={[
              styles.author,
              authorStyleByTemplate[theme.template],
              {
                color: theme.textColor,
                fontFamily: theme.fontFamily,
                fontWeight: theme.isBold ? "700" : "500",
              },
            ]}
          >
            - {author}
          </Text>
        ) : null}
      </View>
      {hasMetaFooter ? (
        <View
          style={[styles.metaFooter, metaFooterStyleByTemplate[theme.template]]}
        >
          {socialHandles.length > 0 ? (
            <View style={styles.socialRow}>
              {socialHandles.map((item) => (
                <View
                  key={`${item.platform}-${item.label}`}
                  style={[
                    styles.socialBadge,
                    { borderColor: hexToRgba(theme.textColor, 0.28) },
                  ]}
                >
                  {item.platform === "instagram" ? (
                    <View
                      style={[
                        styles.instagramIcon,
                        { borderColor: theme.textColor },
                      ]}
                    >
                      <View
                        style={[
                          styles.instagramIconLens,
                          { borderColor: theme.textColor },
                        ]}
                      />
                      <View
                        style={[
                          styles.instagramIconFlash,
                          { backgroundColor: theme.textColor },
                        ]}
                      />
                    </View>
                  ) : (
                    <Text
                      style={[
                        styles.socialPrefix,
                        {
                          color: theme.textColor,
                          fontFamily: theme.fontFamily,
                          fontWeight: "800",
                        },
                      ]}
                    >
                      {item.prefix}
                    </Text>
                  )}
                  <Text
                    style={[
                      styles.socialLabel,
                      {
                        color: theme.textColor,
                        fontFamily: theme.fontFamily,
                        fontWeight: theme.isBold ? "700" : "500",
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
          {theme.showFooter ? (
            <Text
              style={[
                styles.footer,
                footerStyleByTemplate[theme.template],
                {
                  color: theme.textColor,
                  fontFamily: theme.fontFamily,
                  fontWeight: theme.isBold ? "700" : "500",
                },
              ]}
            >
              quotations.app
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    width: 324,
    aspectRatio: 9 / 16,
    overflow: "hidden",
    padding: 26,
    justifyContent: "space-between",
  },
  canvasPreview: {
    borderRadius: 30,
  },
  canvasExport: {
    borderRadius: 0,
  },
  glow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 30,
    shadowColor: "#f0d88b",
    shadowOpacity: 0.65,
    shadowRadius: 34,
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
  },
  backgroundImageStyle: {
    width: "100%",
    height: "100%",
  },
  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    gap: 16,
  },
  spotlightOrb: {
    position: "absolute",
    top: -40,
    right: -30,
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  reminderGlyph: {
    position: "absolute",
    top: 56,
    alignSelf: "center",
    fontSize: 58,
    fontWeight: "900",
    letterSpacing: 4,
  },
  reminderDivider: {
    position: "absolute",
    bottom: 92,
    alignSelf: "center",
    width: 124,
    height: 3,
    borderRadius: 999,
    opacity: 0.84,
  },
  posterStripe: {
    position: "absolute",
    left: 24,
    right: 24,
    height: 8,
    borderRadius: 999,
    opacity: 0.7,
  },
  posterStripeTop: {
    top: 22,
  },
  posterStripeBottom: {
    bottom: 22,
  },
  frameBorder: {
    ...StyleSheet.absoluteFillObject,
    top: 16,
    right: 16,
    bottom: 16,
    left: 16,
    borderWidth: 2,
    borderRadius: 24,
    opacity: 0.7,
  },
  pillarBar: {
    position: "absolute",
    top: 40,
    bottom: 40,
    width: 6,
    borderRadius: 999,
    opacity: 0.75,
  },
  pillarBarLeft: {
    left: 20,
  },
  pillarBarRight: {
    right: 20,
  },
  cornerAccent: {
    position: "absolute",
    width: 46,
    height: 46,
    borderColor: "transparent",
  },
  cornerTopLeft: {
    top: 18,
    left: 18,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  cornerBottomRight: {
    right: 18,
    bottom: 18,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  longformQuoteGlyph: {
    position: "absolute",
    top: 58,
    alignSelf: "center",
    fontSize: 58,
    fontWeight: "800",
    letterSpacing: 4,
    opacity: 0.95,
  },
  longformDivider: {
    position: "absolute",
    bottom: 92,
    alignSelf: "center",
    width: 122,
    height: 3,
    borderRadius: 999,
    opacity: 0.82,
  },
  vibrantOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  signatureUnderline: {
    position: "absolute",
    right: 32,
    left: 32,
    bottom: 72,
    height: 2,
    opacity: 0.65,
  },
  twoToneTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "24%",
    opacity: 0.96,
  },
  twoToneDiagonal: {
    position: "absolute",
    right: -50,
    bottom: 62,
    width: 200,
    height: 88,
    borderRadius: 28,
    transform: [{ rotate: "-28deg" }],
    opacity: 0.88,
  },
  romanceHeart: {
    position: "absolute",
    fontSize: 52,
    fontWeight: "700",
  },
  romanceHeartLeft: {
    top: 58,
    left: 30,
  },
  romanceHeartRight: {
    top: 120,
    right: 30,
  },
  quoteText: {
    fontSize: 30,
    lineHeight: 40,
    fontWeight: "800",
  },
  quoteMark: {
    fontSize: 34,
    lineHeight: 42,
  },
  author: {
    fontSize: 15,
    fontWeight: "600",
  },
  footer: {
    fontSize: 13,
    fontWeight: "700",
  },
  metaFooter: {
    gap: 10,
  },
  socialRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
  },
  socialBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  socialPrefix: {
    fontSize: 11,
    letterSpacing: 0.8,
  },
  instagramIcon: {
    width: 15,
    height: 15,
    borderRadius: 4,
    borderWidth: 1.4,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  instagramIconLens: {
    width: 6,
    height: 6,
    borderRadius: 999,
    borderWidth: 1.2,
  },
  instagramIconFlash: {
    position: "absolute",
    top: 2.2,
    right: 2.2,
    width: 2.2,
    height: 2.2,
    borderRadius: 999,
  },
  socialLabel: {
    fontSize: 12,
  },
});

function hexToRgba(hex: string, alpha: number) {
  const normalized = hex.replace("#", "").trim();
  const value =
    normalized.length === 3
      ? normalized
          .split("")
          .map((char) => char + char)
          .join("")
      : normalized;

  if (!/^[0-9a-f]{6}$/i.test(value)) {
    return `rgba(0,0,0,${alpha})`;
  }

  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);

  return `rgba(${r},${g},${b},${alpha})`;
}

function getBackgroundOverlayAlpha(template: StoryTheme["template"]) {
  switch (template) {
    case "winter":
    case "summer":
    case "rain":
    case "romance":
    case "celebration":
    case "vibrant":
      return 0.16;
    default:
      return 0.38;
  }
}

const contentStyleByTemplate = StyleSheet.create({
  classic: {
    justifyContent: "center",
  },
  spotlight: {
    justifyContent: "center",
    paddingTop: 18,
  },
  reminder: {
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 68,
    paddingBottom: 78,
    paddingHorizontal: 24,
  },
  longform: {
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 64,
    paddingBottom: 72,
    paddingHorizontal: 22,
  },
  poster: {
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 34,
    paddingBottom: 34,
  },
  editorial: {
    justifyContent: "flex-start",
    paddingTop: 54,
  },
  frame: {
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  pillar: {
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  corner: {
    justifyContent: "space-between",
    paddingTop: 42,
    paddingBottom: 42,
  },
  twoTone: {
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingTop: 28,
  },
  vibrant: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },
  summer: {
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 48,
    paddingHorizontal: 26,
  },
  winter: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  rain: {
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 40,
    paddingHorizontal: 24,
  },
  romance: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  celebration: {
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 36,
    paddingHorizontal: 24,
  },
  signature: {
    justifyContent: "flex-end",
    paddingBottom: 82,
  },
});

const quoteStyleByTemplate = StyleSheet.create({
  classic: {},
  spotlight: {
    fontSize: 34,
    lineHeight: 44,
  },
  reminder: {
    fontSize: 31,
    lineHeight: 48,
    textAlign: "center",
    fontStyle: "italic",
  },
  longform: {
    fontSize: 25,
    lineHeight: 38,
    textAlign: "center",
    letterSpacing: 0.2,
    width: "100%",
    maxWidth: 240,
    alignSelf: "center",
    flexShrink: 1,
  },
  poster: {
    fontSize: 32,
    lineHeight: 42,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    textAlign: "center",
  },
  editorial: {
    fontSize: 36,
    lineHeight: 48,
    letterSpacing: -0.4,
  },
  frame: {
    fontSize: 31,
    lineHeight: 42,
    textAlign: "center",
  },
  pillar: {
    fontSize: 31,
    lineHeight: 44,
    textAlign: "center",
  },
  corner: {
    fontSize: 33,
    lineHeight: 44,
  },
  twoTone: {
    fontSize: 31,
    lineHeight: 42,
  },
  vibrant: {
    fontSize: 30,
    lineHeight: 41,
    textAlign: "center",
    letterSpacing: 0.3,
  },
  signature: {
    fontSize: 34,
    lineHeight: 46,
  },
  summer: {
    fontSize: 32,
    lineHeight: 43,
    textAlign: "center",
  },
  winter: {
    fontSize: 31,
    lineHeight: 44,
    textAlign: "center",
  },
  rain: {
    fontSize: 31,
    lineHeight: 44,
    textAlign: "center",
  },
  romance: {
    fontSize: 31,
    lineHeight: 43,
    textAlign: "center",
    fontStyle: "italic",
  },
  celebration: {
    fontSize: 33,
    lineHeight: 44,
    textAlign: "center",
    textTransform: "uppercase",
  },
});

const authorStyleByTemplate = StyleSheet.create({
  classic: {},
  spotlight: {
    opacity: 0.92,
  },
  reminder: {
    textAlign: "center",
    fontSize: 13,
    letterSpacing: 1.2,
  },
  longform: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 1.6,
  },
  poster: {
    fontSize: 14,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    textAlign: "center",
  },
  editorial: {
    fontSize: 15,
    textTransform: "uppercase",
    letterSpacing: 1.4,
  },
  frame: {
    textAlign: "center",
  },
  pillar: {
    textAlign: "center",
    letterSpacing: 1,
  },
  corner: {
    alignSelf: "flex-start",
  },
  twoTone: {
    textTransform: "uppercase",
    letterSpacing: 1.1,
  },
  vibrant: {
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 1.6,
    fontSize: 14,
  },
  signature: {
    alignSelf: "flex-end",
    fontSize: 16,
  },
  summer: {
    textAlign: "center",
  },
  winter: {
    textAlign: "center",
    letterSpacing: 1,
  },
  rain: {
    textAlign: "center",
    fontStyle: "italic",
  },
  romance: {
    textAlign: "center",
    fontStyle: "italic",
  },
  celebration: {
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 1.4,
    fontSize: 14,
  },
});

const footerStyleByTemplate = StyleSheet.create({
  classic: {},
  spotlight: {
    opacity: 0.9,
  },
  reminder: {
    alignSelf: "center",
    opacity: 0.76,
  },
  longform: {
    alignSelf: "center",
    opacity: 0.78,
  },
  poster: {
    alignSelf: "center",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 18,
  },
  editorial: {
    opacity: 0.84,
  },
  frame: {
    alignSelf: "center",
  },
  pillar: {
    alignSelf: "center",
    opacity: 0.78,
  },
  corner: {
    opacity: 0.88,
  },
  twoTone: {
    opacity: 0.88,
  },
  vibrant: {
    alignSelf: "center",
    opacity: 0.9,
    textTransform: "uppercase",
    letterSpacing: 1.4,
  },
  summer: {
    alignSelf: "center",
    opacity: 0.8,
  },
  winter: {
    alignSelf: "center",
    opacity: 0.76,
  },
  rain: {
    alignSelf: "center",
    opacity: 0.8,
  },
  romance: {
    alignSelf: "center",
    opacity: 0.76,
  },
  celebration: {
    alignSelf: "center",
    opacity: 0.84,
    textTransform: "uppercase",
    letterSpacing: 1.4,
  },
  signature: {
    alignSelf: "flex-end",
    opacity: 0.8,
  },
});

const metaFooterStyleByTemplate = StyleSheet.create({
  classic: {},
  spotlight: {},
  reminder: {
    alignItems: "center",
  },
  longform: {
    alignItems: "center",
  },
  poster: {
    alignItems: "center",
    marginBottom: 8,
  },
  editorial: {},
  frame: {
    alignItems: "center",
  },
  pillar: {
    alignItems: "center",
  },
  corner: {},
  twoTone: {},
  vibrant: {
    alignItems: "center",
  },
  summer: {
    alignItems: "center",
  },
  winter: {
    alignItems: "center",
  },
  rain: {
    alignItems: "center",
  },
  romance: {
    alignItems: "center",
  },
  celebration: {
    alignItems: "center",
  },
  signature: {
    alignItems: "flex-end",
  },
});

const quoteSizeStyleByScale = StyleSheet.create({
  small: {
    fontSize: 24,
    lineHeight: 34,
  },
  regular: {},
  large: {
    fontSize: 38,
    lineHeight: 50,
  },
});
