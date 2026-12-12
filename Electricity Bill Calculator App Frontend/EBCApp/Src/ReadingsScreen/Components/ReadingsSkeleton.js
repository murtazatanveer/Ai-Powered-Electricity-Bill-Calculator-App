import { View, ScrollView } from "react-native";
import { useTheme, useThemedStyles } from "../../Theme";
import SkeletonBlock from "../../Common/Components/SkeletonBlock";

const createStyles = (theme) => {
  const { colors, spacing } = theme;
  return {
    scrollContent: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: 116,
      backgroundColor: colors.canvas,
    },
    summaryCard: {
      height: 132,
      borderRadius: 20,
      backgroundColor: colors.surfaceSoft,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
      marginBottom: spacing.md,
      justifyContent: "space-between",
    },
    sectionCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: spacing.md,
      marginBottom: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingBottom: spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      marginBottom: spacing.sm,
    },
    sectionBody: {
      gap: spacing.sm,
    },
    readingCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
      paddingVertical: spacing.sm + 2,
      paddingHorizontal: spacing.md,
      backgroundColor: colors.surfaceSoft,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
  };
};

const ReadingCardSkeleton = ({ styles }) => (
  <View style={styles.readingCard}>
    <View style={{ flex: 1, gap: 6 }}>
      <SkeletonBlock width="45%" height={10} />
      <SkeletonBlock width="35%" height={15} />
    </View>
    <SkeletonBlock width={76} height={36} borderRadius={12} />
  </View>
);

const MonthSectionSkeleton = ({ cards = 2, styles }) => (
  <View style={styles.sectionCard}>
    <View style={styles.sectionHeader}>
      <SkeletonBlock width="40%" height={15} />
      <SkeletonBlock width={28} height={22} borderRadius={999} />
    </View>
    <View style={styles.sectionBody}>
      {Array.from({ length: cards }).map((_, i) => (
        <ReadingCardSkeleton key={i} styles={styles} />
      ))}
    </View>
  </View>
);

const ReadingsSkeleton = () => {
  const { spacing } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.summaryCard}>
        <SkeletonBlock width="35%" height={13} />
        <SkeletonBlock width="48%" height={34} />
      </View>

      <SkeletonBlock
        width={96}
        height={40}
        borderRadius={999}
        style={{ marginBottom: spacing.md }}
      />

      <MonthSectionSkeleton cards={3} styles={styles} />
    </ScrollView>
  );
};

export default ReadingsSkeleton;
