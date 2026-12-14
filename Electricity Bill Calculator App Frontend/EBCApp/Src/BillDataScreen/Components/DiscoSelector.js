import { useState } from "react";
import { View, Text, Image, Pressable, FlatList } from "react-native";
import { useThemedStyles } from "../../Theme";
import BottomSheetModal from "../../Common/Components/BottomSheetModal";

const DISCOS = [
  {
    value: "IESCO",
    label: "IESCO (Islamabad)",
    image: require("../assets/Islamabad.png"),
  },
  {
    value: "LESCO",
    label: "LESCO (Lahore)",
    image: require("../assets/Lahore.png"),
  },
  {
    value: "PESCO",
    label: "PESCO (Peshawar)",
    image: require("../assets/Peshawar.png"),
  },
  {
    value: "GEPCO",
    label: "GEPCO (Gujranwala)",
    image: require("../assets/Gujranwala.png"),
  },
  {
    value: "FESCO",
    label: "FESCO (Faisalabad)",
    image: require("../assets/Faisalabad.png"),
  },
  {
    value: "MEPCO",
    label: "MEPCO (Multan)",
    image: require("../assets/Multan.png"),
  },
  {
    value: "HESCO",
    label: "HESCO (Hyderabad)",
    image: require("../assets/Hyderabad.png"),
  },
  {
    value: "SEPCO",
    label: "SEPCO (Sukkur)",
    image: require("../assets/Sukkur.png"),
  },
  {
    value: "QESCO",
    label: "QESCO (Quetta)",
    image: require("../assets/Quetta.png"),
  },
  {
    value: "K-Electric",
    label: "K-Electric (Karachi)",
    image: require("../assets/Karachi.png"),
  },
  {
    value: "TESCO",
    label: "TESCO (Tribal Areas)",
    image: require("../assets/TribalAreas-25kb.png"),
  },
  {
    value: "HAZECO",
    label: "HAZECO (Hazara)",
    image: require("../assets/Abbottabad.png"),
  },
];

const createStyles = (theme) => {
  const { colors, spacing, typography } = theme;
  return {
    fieldGroup: {
      marginBottom: spacing.lg,
    },
    fieldLabel: {
      ...typography.captionMd,
      color: colors.text,
      marginBottom: spacing.xs,
    },
    trigger: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: colors.surfaceSoft,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      paddingHorizontal: spacing.md,
      minHeight: 48,
      gap: spacing.sm,
    },
    triggerSelected: {
      borderColor: colors.primary,
      backgroundColor: colors.surface,
    },
    triggerError: {
      borderWidth: 2,
      borderColor: colors.borderError,
    },
    triggerText: {
      flex: 1,
      ...typography.bodyMd,
      color: colors.text,
    },
    placeholderText: {
      color: colors.textSubtle,
    },
    triggerAction: {
      ...typography.captionSm,
      color: colors.primary,
    },
    errorText: {
      ...typography.captionSm,
      color: colors.error,
      marginTop: spacing.xs,
    },
    list: {
      paddingBottom: spacing.md,
      gap: spacing.sm,
    },
    item: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: spacing.sm + 2,
      paddingHorizontal: spacing.md,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceSoft,
      gap: spacing.md,
    },
    itemSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    itemText: {
      flex: 1,
      ...typography.bodyMd,
      color: colors.text,
    },
    itemTextSelected: {
      ...typography.bodyStrong,
      color: colors.onPrimary,
    },
    itemImage: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: colors.surface,
    },
  };
};

const DiscoSelector = ({ value, onChange, error }) => {
  const styles = useThemedStyles(createStyles);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSelect = (discoValue) => {
    setIsModalOpen(false);
    setTimeout(() => onChange?.(discoValue), 50);
  };

  const selectedItem = DISCOS.find((d) => d.value === value);
  const displayLabel = selectedItem ? selectedItem.label : null;

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel} maxFontSizeMultiplier={1.3}>
        Electricity Provider (DISCO)
      </Text>

      <Pressable
        style={[
          styles.trigger,
          value && styles.triggerSelected,
          error && styles.triggerError,
        ]}
        onPress={() => setIsModalOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Select electricity provider"
      >
        <Text
          style={[styles.triggerText, !value && styles.placeholderText]}
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
        >
          {displayLabel || "Select your DISCO"}
        </Text>
        <Text style={styles.triggerAction} maxFontSizeMultiplier={1.25}>
          {value ? "Change" : "Select"}
        </Text>
      </Pressable>

      {error ? (
        <Text style={styles.errorText} maxFontSizeMultiplier={1.3}>
          {error}
        </Text>
      ) : null}

      <BottomSheetModal
        visible={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Select DISCO"
        subtitle="Choose your electricity distribution company"
      >
        <FlatList
          data={DISCOS}
          keyExtractor={(item) => item.value}
          style={{ flexGrow: 0 }}
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const isSelected = value === item.value;
            return (
              <Pressable
                style={[styles.item, isSelected && styles.itemSelected]}
                onPress={() => handleSelect(item.value)}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
              >
                <Text
                  style={[
                    styles.itemText,
                    isSelected && styles.itemTextSelected,
                  ]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.3}
                >
                  {item.label}
                </Text>
                <Image
                  source={item.image}
                  style={styles.itemImage}
                  resizeMode="cover"
                  accessibilityIgnoresInvertColors
                />
              </Pressable>
            );
          }}
        />
      </BottomSheetModal>
    </View>
  );
};

export default DiscoSelector;
