import { View, ScrollView, useWindowDimensions } from "react-native";
import { useThemedStyles } from "../../Theme";
import SkeletonBlock from "../../Common/Components/SkeletonBlock";

const createStyles = (theme) => {
  const { colors, isDark, spacing } = theme;
  return {
    scrollContent: {
      paddingBottom: 116,
      backgroundColor: colors.canvas,
    },
    heroWrap: {
      width: "100%",
      marginBottom: spacing.lg,
    },
    cardWrap: {
      width: "100%",
      maxWidth: 560,
      alignSelf: "center",
      paddingHorizontal: spacing.xl,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: spacing.md + 2,
      paddingHorizontal: spacing.lg,
      backgroundColor: isDark ? colors.surfaceElevated : colors.surfaceSoft,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    rowsWrap: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      gap: spacing.sm,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.sm,
      paddingVertical: spacing.sm,
    },
  };
};

const RowSkeleton = ({ styles }) => (
  <View style={styles.row}>
    <SkeletonBlock width="42%" height={12} />
    <SkeletonBlock width={50} height={12} />
    <SkeletonBlock width={60} height={12} />
  </View>
);

const TariffRatesSkeleton = () => {
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();
  const heroHeight = Math.round(windowWidth * (9 / 16));

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroWrap}>
        <SkeletonBlock width="100%" height={heroHeight} borderRadius={0} />
      </View>

      <View style={styles.cardWrap}>
        <View style={styles.card}>
          <View style={styles.header}>
            <SkeletonBlock width="38%" height={16} />
            <SkeletonBlock width={62} height={22} borderRadius={999} />
          </View>
          <View style={styles.rowsWrap}>
            <RowSkeleton styles={styles} />
            <RowSkeleton styles={styles} />
            <RowSkeleton styles={styles} />
            <RowSkeleton styles={styles} />
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default TariffRatesSkeleton;
