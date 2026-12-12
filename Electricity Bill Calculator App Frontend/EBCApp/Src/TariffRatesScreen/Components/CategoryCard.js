import { View, Text, ScrollView } from "react-native";
import { useThemedStyles } from "../../Theme";
import TariffRow from "./TariffRow";

const createStyles = (theme) => {
  const { colors, isDark, spacing, typography, fonts } = theme;
  return {
    card: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1.5,
      borderColor: colors.primary,
      overflow: "hidden",
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.sm,
      paddingVertical: spacing.md + 2,
      paddingHorizontal: spacing.lg,
      backgroundColor: isDark ? colors.surfaceElevated : colors.surfaceSoft,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerLabel: {
      flex: 1,
      ...typography.cardTitle,
      color: colors.text,
    },
    headerCountTag: {
      paddingVertical: 4,
      paddingHorizontal: spacing.sm + 2,
      borderRadius: 999,
      borderWidth: 1,
    },
    headerCount: {
      fontFamily: fonts.bold,
      fontSize: 12,
      lineHeight: 16,
      fontVariant: ["tabular-nums"],
    },
    scrollableList: {
      maxHeight: 96,
    },
    tableHeader: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: spacing.sm + 2,
      paddingHorizontal: spacing.md,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    colLabel: {
      fontFamily: fonts.bold,
      fontSize: 12,
      lineHeight: 16,
      color: colors.textMuted,
    },
    colSlab: {
      width: "50%",
      paddingRight: 8,
    },
    colFixed: {
      width: "25%",
      textAlign: "right",
      paddingRight: 8,
    },
    colRate: {
      width: "25%",
      textAlign: "right",
    },
  };
};

const CategoryCard = ({ categoryKey, colors: categoryColors, slabs }) => {
  const styles = useThemedStyles(createStyles);
  const isUnprotected = categoryKey === "unprotected" && slabs.length > 2;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text
          style={styles.headerLabel}
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
        >
          {categoryColors.label}
        </Text>

        <View
          style={[
            styles.headerCountTag,
            {
              backgroundColor: categoryColors.tint,
              borderColor: categoryColors.border,
            },
          ]}
        >
          <Text
            style={[styles.headerCount, { color: categoryColors.accent }]}
            maxFontSizeMultiplier={1.25}
          >
            {slabs.length} {slabs.length === 1 ? "slab" : "slabs"}
          </Text>
        </View>
      </View>

      <View style={styles.tableHeader}>
        <Text
          style={[styles.colLabel, styles.colSlab]}
          maxFontSizeMultiplier={1.25}
        >
          Slab
        </Text>
        <Text
          style={[styles.colLabel, styles.colFixed]}
          maxFontSizeMultiplier={1.25}
        >
          Fixed
        </Text>
        <Text
          style={[styles.colLabel, styles.colRate]}
          maxFontSizeMultiplier={1.25}
        >
          Rate / Unit
        </Text>
      </View>

      <ScrollView
        style={isUnprotected ? styles.scrollableList : undefined}
        nestedScrollEnabled={isUnprotected}
        scrollEnabled={isUnprotected}
        showsVerticalScrollIndicator={isUnprotected}
      >
        {slabs.map((slab, idx) => (
          <TariffRow
            key={`${slab.type}-${idx}`}
            slab={slab}
            accent={categoryColors.accent}
            index={idx}
            isLast={idx === slabs.length - 1}
          />
        ))}
      </ScrollView>
    </View>
  );
};

export default CategoryCard;
