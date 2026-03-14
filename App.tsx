import { StatusBar } from "expo-status-bar";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { captureRef } from "react-native-view-shot";

import { HistorySection } from "./src/components/HistorySection";
import { StoryPreview } from "./src/components/StoryPreview";
import quotesData from "./quotes.json";
import { hasTemplateBackgrounds, templateBackgrounds } from "./src/data/templateBackgrounds";
import {
  addUserQuote,
  createTables,
  deleteQuote,
  getMeta,
  listLibraryQuotes,
  listUserQuotes,
  replaceLibraryQuotes,
  setMeta,
} from "./src/db";
import type { QuoteCategory, QuoteRecord, QuoteSeed } from "./src/types";

const DEFAULT_FORM = {
  text: "",
  author: "",
};

const DEFAULT_SOCIALS = {
  instagram: "",
  facebook: "",
  x: "",
};

type TemplateOption = {
  id:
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
  label: string;
};

type TemplateGroup = {
  label: string;
  items: TemplateOption[];
};

const TEMPLATE_GROUPS: TemplateGroup[] = [
  {
    label: "Essential",
    items: [
      { id: "classic", label: "Classic" },
      { id: "spotlight", label: "Spotlight" },
      { id: "reminder", label: "Reminder" },
      { id: "longform", label: "Longform" },
      { id: "signature", label: "Signature" },
    ],
  },
  {
    label: "Editorial",
    items: [
      { id: "editorial", label: "Editorial" },
      { id: "poster", label: "Poster" },
      { id: "frame", label: "Frame" },
      { id: "corner", label: "Corner" },
    ],
  },
  {
    label: "Graphic",
    items: [
      { id: "pillar", label: "Pillar" },
      { id: "twoTone", label: "Two-Tone" },
      { id: "vibrant", label: "Vibrant" },
    ],
  },
  {
    label: "Seasonal",
    items: [
      { id: "summer", label: "Summer" },
      { id: "winter", label: "Winter" },
      { id: "rain", label: "Rain" },
      { id: "romance", label: "Romance" },
      { id: "celebration", label: "Celebration" },
    ],
  },
];

const STORY_TEMPLATES = TEMPLATE_GROUPS.flatMap((group) => group.items);
const FONT_OPTIONS = [
  { id: "System", label: "System", value: undefined },
  { id: "serif", label: "Serif", value: "serif" },
  { id: "sans-serif", label: "Sans", value: "sans-serif" },
  { id: "monospace", label: "Mono", value: "monospace" },
] as const;
const TEXT_SIZE_OPTIONS = [
  { id: "small", label: "Small" },
  { id: "regular", label: "Regular" },
  { id: "large", label: "Large" },
] as const;
const CATEGORY_OPTIONS: Array<{ id: "random" | QuoteCategory; label: string }> = [
  { id: "random", label: "Random" },
  { id: "funny", label: "Funny" },
  { id: "inspiring", label: "Inspiring" },
  { id: "romantic", label: "Romantic" },
];

const BACKGROUND_PRESETS = ["#132821", "#1d3b2f", "#bf5f36", "#5d3a1a", "#3f506b", "#f1e7d0"];
const ACCENT_PRESETS = ["#f0d88b", "#d95d39", "#ff8c42", "#74a57f", "#8ecae6", "#f4a261"];
const TEXT_PRESETS = ["#fbf8ef", "#ffffff", "#f0d88b", "#16261d", "#21372c", "#bf5f36"];
const FALLBACK_BACKGROUND_COLOR = "#132821";
const FALLBACK_ACCENT_COLOR = "#f0d88b";
const FALLBACK_TEXT_COLOR = "#fbf8ef";
const STORY_PRESETS_KEY = "story_presets";

export default function App() {
  const { width } = useWindowDimensions();
  const isWideScreen = width >= 1080;
  const [libraryQuotes, setLibraryQuotes] = useState<QuoteRecord[]>([]);
  const [userQuotes, setUserQuotes] = useState<QuoteRecord[]>([]);
  const [selectedQuote, setSelectedQuote] = useState<QuoteRecord | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<"random" | QuoteCategory>("random");
  const [form, setForm] = useState(DEFAULT_FORM);
  const [socials, setSocials] = useState(DEFAULT_SOCIALS);
  const [loading, setLoading] = useState(true);
  const [showAuthor, setShowAuthor] = useState(true);
  const [showQuoteMarks, setShowQuoteMarks] = useState(true);
  const [showFooter, setShowFooter] = useState(false);
  const [template, setTemplate] = useState<(typeof STORY_TEMPLATES)[number]["id"]>("classic");
  const [selectedFontId, setSelectedFontId] = useState<(typeof FONT_OPTIONS)[number]["id"]>("System");
  const [isBold, setIsBold] = useState(true);
  const [textSize, setTextSize] = useState<(typeof TEXT_SIZE_OPTIONS)[number]["id"]>("regular");
  const [backgroundColor, setBackgroundColor] = useState("#132821");
  const [accentColor, setAccentColor] = useState("#f0d88b");
  const [textColor, setTextColor] = useState("#fbf8ef");
  const [presetName, setPresetName] = useState("");
  const [savedPresets, setSavedPresets] = useState<StoryPreset[]>([]);
  const [openColorControl, setOpenColorControl] = useState<"background" | "accent" | "text" | null>(
    null,
  );
  const [backgroundIndexes, setBackgroundIndexes] = useState<Record<string, number>>({});
  const [isExporting, setIsExporting] = useState(false);
  const storyRef = useRef<View>(null);

  useEffect(() => {
    const bootstrap = async () => {
      await createTables();
      await replaceLibraryQuotes(normalizeStarterQuotes(quotesData));
      await reloadQuotes();
      setSavedPresets(await loadStoryPresets());
      setLoading(false);
    };

    bootstrap().catch((error: unknown) => {
      console.error("bootstrap failed", error);
      Alert.alert("Setup failed", "The local quote library could not be initialized.");
      setLoading(false);
    });
  }, []);

  const selectedFontValue = FONT_OPTIONS.find((option) => option.id === selectedFontId)?.value;
  const templateBackgroundOptions = hasTemplateBackgrounds(template) ? templateBackgrounds[template] : null;
  const activeBackgroundIndex =
    templateBackgroundOptions && templateBackgroundOptions.length > 0
      ? (backgroundIndexes[template] ?? 0) % templateBackgroundOptions.length
      : 0;
  const activeBackgroundImage = templateBackgroundOptions?.[activeBackgroundIndex];
  const selectedCategoryQuotes = useMemo(() => {
    if (selectedCategory === "random") {
      return libraryQuotes;
    }

    return libraryQuotes.filter((quote) => quote.category === selectedCategory);
  }, [libraryQuotes, selectedCategory]);

  const draftStoryQuote = useMemo<QuoteRecord | null>(() => {
    if (!form.text.trim()) {
      return null;
    }

    return {
      id: "draft-preview",
      text: form.text.trim(),
      author: form.author.trim() || null,
      category: null,
      source: "user",
      deliveredOn: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    };
  }, [form.author, form.text]);

  const storyQuote = draftStoryQuote ?? selectedQuote ?? selectedCategoryQuotes[0] ?? userQuotes[0] ?? null;

  const reloadQuotes = async () => {
    const [library, user] = await Promise.all([listLibraryQuotes(), listUserQuotes()]);
    setLibraryQuotes(library);
    setUserQuotes(user);
    setSelectedQuote((current) => {
      if (!current) {
        return library[0] ?? user[0] ?? null;
      }

      const combined = [...library, ...user];
      return combined.find((quote) => quote.id === current.id && quote.source === current.source) ?? library[0] ?? user[0] ?? null;
    });
  };

  const handleUseExistingQuote = () => {
    if (selectedCategoryQuotes.length === 0) {
      Alert.alert("No quotes available", "There are no quotes in this category yet.");
      return;
    }

    if (selectedCategoryQuotes.length === 1) {
      setSelectedQuote(selectedCategoryQuotes[0]);
      return;
    }

    const currentIndex = selectedQuote
      ? selectedCategoryQuotes.findIndex(
          (quote) => quote.id === selectedQuote.id && quote.source === selectedQuote.source,
        )
      : -1;

    let nextIndex = Math.floor(Math.random() * selectedCategoryQuotes.length);

    if (currentIndex >= 0) {
      while (nextIndex === currentIndex) {
        nextIndex = Math.floor(Math.random() * selectedCategoryQuotes.length);
      }
    }

    setSelectedQuote(selectedCategoryQuotes[nextIndex]);
  };

  const handleSaveUserQuote = async () => {
    if (!form.text.trim()) {
      Alert.alert("Quote required", "Enter a quote before saving.");
      return;
    }

    const created = await addUserQuote({
      text: form.text,
      author: form.author || null,
    });

    setForm(DEFAULT_FORM);
    await reloadQuotes();
    setSelectedQuote(created);
  };

  const captureStoryFile = async () => {
    if (!storyRef.current || !storyQuote) {
      return null;
    }

    setIsExporting(true);
    await waitForNextFrame();

    try {
      const dataUri = await captureRef(storyRef, {
        format: "png",
        quality: 1,
        result: "data-uri",
      });

      return await dataUriToFile(dataUri, "quote-story.png");
    } finally {
      setIsExporting(false);
    }
  };

  const handleNativeShareStory = async () => {
    if (!storyRef.current || !storyQuote) {
      return;
    }

    try {
      setIsExporting(true);
      await waitForNextFrame();

      const uri = await captureRef(storyRef, {
        format: "png",
        quality: 1,
      });

      await Share.share({
        url: uri,
        message: formatQuoteShare(storyQuote),
      });
    } catch (error) {
      console.error(error);
      Alert.alert("Share failed", "The story image could not be created.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadImage = async () => {
    if (Platform.OS !== "web") {
      await handleNativeShareStory();
      return;
    }

    try {
      const file = await captureStoryFile();

      if (!file) {
        return;
      }

      downloadFile(file, "quote-story.png");
    } catch (error) {
      console.error(error);
      Alert.alert("Download failed", "The story image could not be downloaded.");
    }
  };

  const handleCopyImage = async () => {
    if (Platform.OS !== "web") {
      await handleNativeShareStory();
      return;
    }

    try {
      const file = await captureStoryFile();

      if (!file) {
        return;
      }

      const clipboard = navigator.clipboard as Clipboard & {
        write?: (items: ClipboardItem[]) => Promise<void>;
      };

      if (!clipboard.write || typeof ClipboardItem === "undefined") {
        Alert.alert("Copy unavailable", "Your browser does not support copying images yet.");
        return;
      }

      await clipboard.write([new ClipboardItem({ [file.type || "image/png"]: file })]);
    } catch (error) {
      console.error(error);
      Alert.alert("Copy failed", "The story image could not be copied.");
    }
  };

  const handleDeleteQuote = async (quote: QuoteRecord) => {
    await deleteQuote(quote.id, quote.source);
    await reloadQuotes();
  };

  const handleShuffleBackground = () => {
    if (!templateBackgroundOptions || templateBackgroundOptions.length < 2) {
      return;
    }

    setBackgroundIndexes((current) => ({
      ...current,
      [template]: ((current[template] ?? 0) + 1) % templateBackgroundOptions.length,
    }));
  };

  const currentPreset = buildCurrentPreset({
    presetName: presetName.trim() || "Untitled",
    template,
    backgroundColor: resolveColor(backgroundColor, FALLBACK_BACKGROUND_COLOR),
    accentColor: resolveColor(accentColor, FALLBACK_ACCENT_COLOR),
    textColor: resolveColor(textColor, FALLBACK_TEXT_COLOR),
    selectedFontId,
    isBold,
    textSize,
    showAuthor,
    showQuoteMarks,
    showFooter,
  });

  const handleSavePreset = async () => {
    const name = presetName.trim();

    if (!name) {
      Alert.alert("Preset name required", "Enter a preset name before saving.");
      return;
    }

    const nextPresets = upsertPreset(savedPresets, {
      ...currentPreset,
      name,
    });
    setSavedPresets(nextPresets);
    await persistStoryPresets(nextPresets);
  };

  const handleApplyPreset = (preset: StoryPreset) => {
    setPresetName(preset.name);
    setTemplate(preset.template);
    setBackgroundColor(preset.backgroundColor);
    setAccentColor(preset.accentColor);
    setTextColor(preset.textColor);
    setSelectedFontId(preset.selectedFontId);
    setIsBold(preset.isBold);
    setTextSize(preset.textSize);
    setShowAuthor(preset.showAuthor);
    setShowQuoteMarks(preset.showQuoteMarks);
    setShowFooter(preset.showFooter);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Quote Studio</Text>
          <Text style={styles.title}>Stories from a built-in quote library or your own words.</Text>
          <Text style={styles.subtitle}>
            On launch the app resets the starter library from local `quotes.json`. Then you can
            pull random, funny, inspiring, or romantic quotes into the editor.
          </Text>

          <View style={styles.heroMeta}>
            <MetaPill label="Ready" />
            <MetaPill label={`${libraryQuotes.length} starter quotes`} />
            <MetaPill label={`${userQuotes.length} personal quotes`} />
          </View>

        </View>

        <View style={[styles.workspace, isWideScreen && styles.workspaceWide]}>
          <View style={[styles.previewColumn, isWideScreen && styles.previewColumnWide]}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Use an existing quote</Text>
              <Text style={styles.sectionCopy}>
                Pick a starter category, then shuffle until you find the right quote.
              </Text>
              <View style={styles.toggleRow}>
                {CATEGORY_OPTIONS.map((option) => (
                  <ToggleChip
                    key={option.id}
                    label={option.label}
                    enabled={selectedCategory === option.id}
                    onPress={() => setSelectedCategory(option.id)}
                  />
                ))}
              </View>
              <ActionButton label="Shuffle quote" onPress={handleUseExistingQuote} size="compact" />
            </View>

            <View style={styles.previewPanel}>
              <Pressable onPress={handleShuffleBackground} style={styles.previewTapTarget}>
                <View ref={storyRef} collapsable={false} style={styles.storyShot}>
                  <StoryPreview
                    quote={storyQuote}
                    backgroundImage={activeBackgroundImage}
                    socialHandles={buildStorySocialHandles(socials)}
                    exportMode={isExporting}
                    theme={{
                      backgroundColor: resolveColor(backgroundColor, FALLBACK_BACKGROUND_COLOR),
                      textColor: resolveColor(textColor, FALLBACK_TEXT_COLOR),
                      showAuthor,
                      showQuoteMarks,
                      showFooter,
                      template,
                      fontFamily: selectedFontValue,
                      isBold,
                      textSize,
                      accentColor: resolveColor(accentColor, FALLBACK_ACCENT_COLOR),
                    }}
                  />
                </View>
              </Pressable>
              {templateBackgroundOptions && templateBackgroundOptions.length > 1 ? (
                <Text style={styles.previewHint}>Click preview to shuffle background</Text>
              ) : null}
              <View style={styles.previewActions}>
                {Platform.OS === "web" ? (
                  <>
                    <ActionButton label="Download image" onPress={handleDownloadImage} size="compact" />
                    <ActionButton
                      label="Copy image"
                      onPress={handleCopyImage}
                      variant="secondary"
                      size="compact"
                    />
                  </>
                ) : (
                  <ActionButton
                    label="Share image"
                    onPress={handleNativeShareStory}
                    variant="secondary"
                    size="compact"
                  />
                )}
              </View>
            </View>

            <View style={[styles.section, isWideScreen && styles.composePanel]}>
              <Text style={styles.sectionTitle}>Write your own quotation</Text>
              <Text style={styles.helperCopy}>
                The preview updates as you type. Saving only stores the quote in your personal list.
              </Text>
              <TextInput
                placeholder="Type your quote"
                placeholderTextColor="#6f7567"
                multiline
                style={[styles.input, styles.textarea, isWideScreen && styles.textareaCompact]}
                value={form.text}
                onChangeText={(text) => setForm((current) => ({ ...current, text }))}
              />
              <TextInput
                placeholder="Author (optional)"
                placeholderTextColor="#6f7567"
                style={styles.input}
                value={form.author}
                onChangeText={(author) => setForm((current) => ({ ...current, author }))}
              />
              <View style={styles.composeActions}>
                <ActionButton label="Save" onPress={handleSaveUserQuote} size="compact" />
              </View>
            </View>
          </View>

          <View style={[styles.controlsColumn, isWideScreen && styles.controlsColumnWide]}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Story controls</Text>
              <Text style={styles.sectionCopy}>
                Templates, typography, color, and optional social tags live here. Missing authors are
                handled automatically in preview and share.
              </Text>

              <View style={styles.toggleRow}>
                <ToggleChip
                  label="Show author"
                  enabled={showAuthor}
                  onPress={() => setShowAuthor((current) => !current)}
                />
                <ToggleChip
                  label="Show quote marks"
                  enabled={showQuoteMarks}
                  onPress={() => setShowQuoteMarks((current) => !current)}
                />
                <ToggleChip
                  label="Show footer"
                  enabled={showFooter}
                  onPress={() => setShowFooter((current) => !current)}
                />
                <ToggleChip
                  label={isBold ? "Bold text" : "Regular text"}
                  enabled={isBold}
                  onPress={() => setIsBold((current) => !current)}
                />
              </View>

              <View style={styles.controlGroup}>
                <Text style={styles.controlLabel}>Saved presets</Text>
                {savedPresets.length > 0 ? (
                  <View style={styles.toggleRow}>
                    {savedPresets.map((preset) => (
                      <ToggleChip
                        key={preset.name}
                        label={preset.name}
                        enabled={false}
                        onPress={() => handleApplyPreset(preset)}
                      />
                    ))}
                  </View>
                ) : (
                  <Text style={styles.helperCopy}>No saved presets yet.</Text>
                )}
                <TextInput
                  placeholder="Preset name"
                  placeholderTextColor="#6f7567"
                  style={styles.input}
                  value={presetName}
                  onChangeText={setPresetName}
                />
                <ActionButton label="Save preset" onPress={handleSavePreset} size="compact" />
              </View>

              <View style={styles.controlGroup}>
                <Text style={styles.controlLabel}>Template</Text>
                <View style={styles.templateGroupList}>
                  {TEMPLATE_GROUPS.map((group) => (
                    <View key={group.label} style={styles.templateGroup}>
                      <Text style={styles.templateGroupLabel}>{group.label}</Text>
                      <View style={styles.toggleRow}>
                        {group.items.map((item) => (
                          <ToggleChip
                            key={item.id}
                            label={item.label}
                            enabled={template === item.id}
                            onPress={() => setTemplate(item.id)}
                          />
                        ))}
                      </View>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.controlGroup}>
                <Text style={styles.controlLabel}>Font</Text>
                <View style={styles.toggleRow}>
                  {FONT_OPTIONS.map((item) => (
                    <ToggleChip
                      key={item.id}
                      label={item.label}
                      enabled={selectedFontId === item.id}
                      onPress={() => setSelectedFontId(item.id)}
                    />
                  ))}
                </View>
              </View>

              <View style={styles.controlGroup}>
                <Text style={styles.controlLabel}>Text size</Text>
                <View style={styles.toggleRow}>
                  {TEXT_SIZE_OPTIONS.map((item) => (
                    <ToggleChip
                      key={item.id}
                      label={item.label}
                      enabled={textSize === item.id}
                      onPress={() => setTextSize(item.id)}
                    />
                  ))}
                </View>
              </View>

              <View style={styles.controlGroup}>
                <Text style={styles.controlLabel}>Social handles</Text>
                <Text style={styles.helperCopy}>
                  These are optional. The preview shows them as simple IG, FB, and X badges near the bottom.
                </Text>
                <TextInput
                  placeholder="@yourinstagram"
                  placeholderTextColor="#6f7567"
                  style={styles.input}
                  value={socials.instagram}
                  onChangeText={(instagram) => setSocials((current) => ({ ...current, instagram }))}
                />
                <TextInput
                  placeholder="facebook page or handle"
                  placeholderTextColor="#6f7567"
                  style={styles.input}
                  value={socials.facebook}
                  onChangeText={(facebook) => setSocials((current) => ({ ...current, facebook }))}
                />
                <TextInput
                  placeholder="@yourxhandle"
                  placeholderTextColor="#6f7567"
                  style={styles.input}
                  value={socials.x}
                  onChangeText={(x) => setSocials((current) => ({ ...current, x }))}
                />
              </View>

              <ColorControl
                label="Background color"
                value={backgroundColor}
                presets={BACKGROUND_PRESETS}
                isOpen={openColorControl === "background"}
                onToggle={() =>
                  setOpenColorControl((current) => (current === "background" ? null : "background"))
                }
                onPick={setBackgroundColor}
                onChangeText={setBackgroundColor}
              />

              {template === "twoTone" ? (
                <ColorControl
                  label="Second color"
                  value={accentColor}
                  presets={ACCENT_PRESETS}
                  isOpen={openColorControl === "accent"}
                  onToggle={() =>
                    setOpenColorControl((current) => (current === "accent" ? null : "accent"))
                  }
                  onPick={setAccentColor}
                  onChangeText={setAccentColor}
                />
              ) : null}

              <ColorControl
                label="Text color"
                value={textColor}
                presets={TEXT_PRESETS}
                isOpen={openColorControl === "text"}
                onToggle={() => setOpenColorControl((current) => (current === "text" ? null : "text"))}
                onPick={setTextColor}
                onChangeText={setTextColor}
              />
            </View>
          </View>
        </View>

        <HistorySection
          title="Your quotations"
          items={userQuotes}
          emptyLabel="Save a custom quote to start your personal library."
          onSelect={setSelectedQuote}
          onDelete={handleDeleteQuote}
        />

        <HistorySection
          title="Starter library"
          items={selectedCategoryQuotes}
          emptyLabel="No starter quotes in this category yet."
          onSelect={setSelectedQuote}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function MetaPill({ label }: { label: string }) {
  return (
    <View style={styles.metaPill}>
      <Text style={styles.metaPillLabel}>{label}</Text>
    </View>
  );
}

function ActionButton({
  label,
  onPress,
  variant = "primary",
  size = "regular",
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
  size?: "regular" | "compact";
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        size === "compact" ? styles.buttonCompact : styles.buttonRegular,
        variant === "secondary" ? styles.buttonSecondary : styles.buttonPrimary,
        pressed && styles.buttonPressed,
      ]}
    >
      <Text
        style={[
          styles.buttonLabel,
          variant === "secondary" ? styles.buttonLabelSecondary : styles.buttonLabelPrimary,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function ToggleChip({
  label,
  enabled,
  onPress,
}: {
  label: string;
  enabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.toggleChip,
        enabled ? styles.toggleChipEnabled : styles.toggleChipDisabled,
        pressed && styles.buttonPressed,
      ]}
    >
      <Text style={[styles.toggleChipLabel, enabled && styles.toggleChipLabelEnabled]}>{label}</Text>
    </Pressable>
  );
}

function ColorControl({
  label,
  value,
  presets,
  isOpen,
  onToggle,
  onPick,
  onChangeText,
}: {
  label: string;
  value: string;
  presets: string[];
  isOpen: boolean;
  onToggle: () => void;
  onPick: (value: string) => void;
  onChangeText: (value: string) => void;
}) {
  return (
    <View style={styles.controlGroup}>
      <Pressable onPress={onToggle} style={styles.colorControlHeader}>
        <View style={styles.colorControlTitleRow}>
          <View style={[styles.colorPreviewSwatch, { backgroundColor: resolveColor(value, "#c8b99a") }]} />
          <Text style={styles.controlLabel}>{label}</Text>
        </View>
        <Text style={styles.colorControlValue}>{isOpen ? "Hide" : value}</Text>
      </Pressable>
      {isOpen ? (
        <>
          <View style={styles.colorRow}>
            {presets.map((preset) => {
              const selected = value.toLowerCase() === preset.toLowerCase();

              return (
                <Pressable
                  key={preset}
                  onPress={() => onPick(preset)}
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: preset },
                    selected && styles.colorSwatchSelected,
                  ]}
                />
              );
            })}
          </View>
          <TextInput
            value={value}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="#132821"
            placeholderTextColor="#6f7567"
            style={styles.input}
            onChangeText={onChangeText}
          />
        </>
      ) : null}
    </View>
  );
}

function resolveColor(value: string, fallback: string) {
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim()) ? value.trim() : fallback;
}

function formatQuoteShare(quote: QuoteRecord) {
  return quote.author ? `"${quote.text}" — ${quote.author}` : `"${quote.text}"`;
}

function buildStorySocialHandles(input: typeof DEFAULT_SOCIALS) {
  return [
    { platform: "instagram", label: normalizeHandle(input.instagram, true), prefix: "IG" },
    { platform: "facebook", label: normalizeHandle(input.facebook, false), prefix: "FB" },
    { platform: "x", label: normalizeHandle(input.x, true), prefix: "X" },
  ].filter((item) => item.label) as Array<{
    platform: "instagram" | "facebook" | "x";
    label: string;
    prefix: "IG" | "FB" | "X";
  }>;
}

function normalizeHandle(value: string, preferAt: boolean) {
  const trimmed = value.trim();

  if (!trimmed) {
    return "";
  }

  if (!preferAt || trimmed.startsWith("@")) {
    return trimmed;
  }

  return `@${trimmed.replace(/^@+/, "")}`;
}

async function dataUriToFile(dataUri: string, fileName: string) {
  const response = await fetch(dataUri);
  const blob = await response.blob();
  return new File([blob], fileName, { type: blob.type || "image/png" });
}

function downloadFile(file: File, fileName: string) {
  const url = URL.createObjectURL(file);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function waitForNextFrame() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

function normalizeStarterQuotes(input: Array<{ category: string; quote: string; author: string | null }>): QuoteSeed[] {
  return input.reduce<QuoteSeed[]>((quotes, item, index) => {
    if (!isQuoteCategory(item.category) || !item.quote.trim()) {
      return quotes;
    }

    quotes.push({
      id: `${item.category}-${index + 1}`,
      category: item.category,
      quote: item.quote.trim(),
      author: item.author?.trim() || null,
    });

    return quotes;
  }, []);
}

function isQuoteCategory(value: string): value is QuoteCategory {
  return value === "random" || value === "funny" || value === "inspiring" || value === "romantic";
}

async function loadStoryPresets(): Promise<StoryPreset[]> {
  const raw = await getMeta(STORY_PRESETS_KEY);

  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as StoryPreset[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function persistStoryPresets(presets: StoryPreset[]) {
  await setMeta(STORY_PRESETS_KEY, JSON.stringify(presets));
}

function upsertPreset(presets: StoryPreset[], next: StoryPreset) {
  const filtered = presets.filter((preset) => preset.name !== next.name);
  return [next, ...filtered].slice(0, 12);
}

function buildCurrentPreset(input: {
  presetName: string;
  template: (typeof STORY_TEMPLATES)[number]["id"];
  backgroundColor: string;
  accentColor: string;
  textColor: string;
  selectedFontId: (typeof FONT_OPTIONS)[number]["id"];
  isBold: boolean;
  textSize: (typeof TEXT_SIZE_OPTIONS)[number]["id"];
  showAuthor: boolean;
  showQuoteMarks: boolean;
  showFooter: boolean;
}): StoryPreset {
  return {
    name: input.presetName,
    template: input.template,
    backgroundColor: input.backgroundColor,
    accentColor: input.accentColor,
    textColor: input.textColor,
    selectedFontId: input.selectedFontId,
    isBold: input.isBold,
    textSize: input.textSize,
    showAuthor: input.showAuthor,
    showQuoteMarks: input.showQuoteMarks,
    showFooter: input.showFooter,
  };
}

type StoryPreset = {
  name: string;
  template: (typeof STORY_TEMPLATES)[number]["id"];
  backgroundColor: string;
  accentColor: string;
  textColor: string;
  selectedFontId: (typeof FONT_OPTIONS)[number]["id"];
  isBold: boolean;
  textSize: (typeof TEXT_SIZE_OPTIONS)[number]["id"];
  showAuthor: boolean;
  showQuoteMarks: boolean;
  showFooter: boolean;
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f5efe2",
  },
  container: {
    paddingHorizontal: 18,
    paddingVertical: 20,
    gap: 18,
  },
  workspace: {
    gap: 18,
  },
  workspaceWide: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  previewColumn: {
    gap: 18,
  },
  previewColumnWide: {
    flex: 0.9,
  },
  controlsColumn: {
    gap: 18,
  },
  controlsColumnWide: {
    flex: 1.1,
  },
  hero: {
    borderRadius: 28,
    padding: 22,
    backgroundColor: "#1d3b2f",
    gap: 14,
  },
  eyebrow: {
    color: "#f0d88b",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    fontSize: 12,
    fontWeight: "700",
  },
  title: {
    color: "#fbf8ef",
    fontSize: 32,
    fontWeight: "800",
    lineHeight: 38,
  },
  subtitle: {
    color: "#d7e4d6",
    fontSize: 16,
    lineHeight: 24,
  },
  heroMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  metaPill: {
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.12)",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  metaPillLabel: {
    color: "#fbf8ef",
    fontSize: 13,
    fontWeight: "600",
  },
  section: {
    backgroundColor: "#fffcf6",
    borderRadius: 24,
    padding: 18,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#16261d",
  },
  sectionCopy: {
    fontSize: 15,
    lineHeight: 22,
    color: "#475448",
  },
  helperCopy: {
    fontSize: 14,
    lineHeight: 20,
    color: "#6b756b",
  },
  input: {
    borderRadius: 18,
    backgroundColor: "#f0e7d6",
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: "#16261d",
    fontSize: 16,
  },
  textarea: {
    minHeight: 120,
    textAlignVertical: "top",
  },
  textareaCompact: {
    minHeight: 84,
  },
  button: {
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonRegular: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  buttonCompact: {
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  buttonPrimary: {
    backgroundColor: "#bf5f36",
  },
  buttonSecondary: {
    backgroundColor: "#efe4ce",
  },
  buttonPressed: {
    opacity: 0.88,
  },
  buttonLabel: {
    fontSize: 15,
    fontWeight: "700",
  },
  buttonLabelPrimary: {
    color: "#fffaf5",
  },
  buttonLabelSecondary: {
    color: "#21372c",
  },
  previewPanel: {
    borderRadius: 24,
    backgroundColor: "#fffcf6",
    paddingVertical: 18,
    alignItems: "center",
  },
  previewTapTarget: {
    alignItems: "center",
  },
  previewHint: {
    marginTop: 10,
    color: "#68786e",
    fontSize: 13,
    fontWeight: "700",
  },
  previewActions: {
    marginTop: 14,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
  },
  storyShot: {
    alignSelf: "center",
  },
  composePanel: {
    gap: 10,
  },
  composeActions: {
    flexDirection: "row",
    gap: 10,
  },
  toggleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  toggleChip: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
  },
  toggleChipEnabled: {
    backgroundColor: "#1d3b2f",
    borderColor: "#1d3b2f",
  },
  toggleChipDisabled: {
    backgroundColor: "#f4eddf",
    borderColor: "#d9ceb8",
  },
  toggleChipLabel: {
    color: "#475448",
    fontSize: 14,
    fontWeight: "700",
  },
  toggleChipLabelEnabled: {
    color: "#fbf8ef",
  },
  controlGroup: {
    gap: 10,
  },
  templateGroupList: {
    gap: 12,
  },
  templateGroup: {
    gap: 8,
  },
  templateGroupLabel: {
    color: "#68786e",
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  colorControlHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 18,
    backgroundColor: "#f4eddf",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  colorControlTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  controlLabel: {
    color: "#21372c",
    fontSize: 15,
    fontWeight: "700",
  },
  colorControlValue: {
    color: "#68786e",
    fontSize: 14,
    fontWeight: "700",
  },
  colorPreviewSwatch: {
    width: 20,
    height: 20,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
  },
  colorRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  colorSwatch: {
    width: 34,
    height: 34,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: "transparent",
  },
  colorSwatchSelected: {
    borderColor: "#16261d",
  },
});
