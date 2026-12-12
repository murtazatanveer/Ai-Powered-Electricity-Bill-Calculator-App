import { View, ScrollView, useWindowDimensions } from "react-native";
import { useTheme, useThemedStyles } from "../../Theme";
import SkeletonBlock from "../../Common/Components/SkeletonBlock";

const createStyles = (theme) => {
  const { colors, isDark, spacing } = theme;
  return {
    scrollContent: {
      paddingBottom: 116,
      backgroundColor: colors.canvas,
    },
    heroPlaceholder: {
      marginBottom: spacing.md,
      overflow: "hidden",
    },
    bodyPadded: {
      paddingHorizontal: spacing.lg,
    },
    subtitlePlaceholder: {
      marginBottom: spacing.md,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: spacing.lg,
      marginBottom: spacing.lg,
      borderWidth: 1,
      borderColor: isDark ? "#2A2A2A" : "#E5E7EB",
    },
    stripRow: {
      flexDirection: "row",
      gap: 12,
      marginBottom: spacing.lg,
    },
    stripItem: {
      width: 248,
      height: 112,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: isDark ? "#2A2A2A" : "#E5E7EB",
      padding: spacing.lg,
      gap: spacing.sm,
    },
    grid: {
      gap: spacing.md,
      marginBottom: spacing.lg,
    },
    gridRow: {
      flexDirection: "row",
      gap: spacing.md,
    },
    tile: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: spacing.lg,
      borderWidth: 1,
      borderColor: isDark ? "#2A2A2A" : "#E5E7EB",
      minHeight: 112,
      justifyContent: "space-between",
    },
  };
};

const TileSkeleton = ({ styles, spacing }) => (
  <View style={styles.tile}>
    <SkeletonBlock width="58%" height={12} />
    <View>
      <SkeletonBlock width="68%" height={24} />
      <SkeletonBlock width="52%" height={11} style={{ marginTop: spacing.xs }} />
    </View>
  </View>
);

const SmartRecommendationSkeleton = () => {
  const { spacing } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();
  const heroHeight = Math.round(windowWidth * (9 / 16));

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.heroPlaceholder,
          { width: windowWidth, height: heroHeight },
        ]}
      >
        <SkeletonBlock width="100%" height="100%" borderRadius={0} />
      </View>

      <View style={styles.bodyPadded}>
        <View style={styles.subtitlePlaceholder}>
          <SkeletonBlock width="55%" height={18} />
        </View>

        <View style={styles.card}>
          <SkeletonBlock width="90%" height={16} />
          <SkeletonBlock
            width="72%"
            height={16}
            style={{ marginTop: spacing.xs }}
          />
          <SkeletonBlock
            width="42%"
            height={24}
            borderRadius={999}
            style={{ marginTop: spacing.md }}
          />
        </View>

        <View style={styles.stripRow}>
          <View style={styles.stripItem}>
            <SkeletonBlock width="24%" height={12} />
            <SkeletonBlock width="92%" height={13} />
            <SkeletonBlock width="70%" height={13} />
          </View>
          <View style={styles.stripItem}>
            <SkeletonBlock width="24%" height={12} />
            <SkeletonBlock width="86%" height={13} />
            <SkeletonBlock width="64%" height={13} />
          </View>
        </View>

        <View style={styles.grid}>
          <View style={styles.gridRow}>
            <TileSkeleton styles={styles} spacing={spacing} />
            <TileSkeleton styles={styles} spacing={spacing} />
          </View>
          <View style={styles.gridRow}>
            <TileSkeleton styles={styles} spacing={spacing} />
            <TileSkeleton styles={styles} spacing={spacing} />
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default SmartRecommendationSkeleton;
