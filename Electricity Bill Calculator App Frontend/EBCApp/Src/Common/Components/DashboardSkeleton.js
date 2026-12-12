import { View, ScrollView, useWindowDimensions } from "react-native";
import { useTheme, useThemedStyles, RADIUS } from "../../Theme";
import SkeletonBlock from "./SkeletonBlock";

const createStyles = (theme) => {
  const { colors, isDark, spacing, radius } = theme;
  return {
    scrollContent: {
      paddingBottom: 116,
      backgroundColor: colors.canvas,
    },
    bodyPadded: {
      paddingHorizontal: spacing.lg,
    },
    heroPlaceholder: {
      marginBottom: spacing.md,
      overflow: "hidden",
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: spacing.lg,
      marginBottom: spacing.lg,
      borderWidth: 1,
      borderColor: isDark ? "#2A2A2A" : "#E5E7EB",
    },
    cardHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.sm,
    },
    divider: {
      height: 1,
      backgroundColor: isDark ? "#262626" : "#EFEFEF",
      marginVertical: spacing.md,
    },
    stripRow: {
      flexDirection: "row",
      gap: 12,
      marginBottom: spacing.lg,
    },
    stripItem: {
      width: 240,
      height: 135,
      borderRadius: 16,
      overflow: "hidden",
    },
    ledgerRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 10,
    },
    chartWrap: {
      flexDirection: "row",
      alignItems: "flex-end",
      justifyContent: "space-between",
      height: 140,
      gap: spacing.xs,
    },
    chartColumn: {
      flex: 1,
      alignItems: "center",
      justifyContent: "flex-end",
    },
    chartBar: {
      width: "70%",
      borderTopLeftRadius: radius.sm,
      borderTopRightRadius: radius.sm,
    },
  };
};

const DashboardSkeleton = () => {
  const { colors, spacing } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();
  const heroHeight = Math.round(windowWidth * (9 / 16));

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Top illustration skeleton (edge-to-edge 16:9) */}
      <View style={[styles.heroPlaceholder, { width: windowWidth, height: heroHeight }]}>
        <SkeletonBlock width="100%" height="100%" borderRadius={0} />
      </View>

      <View style={styles.bodyPadded}>
        {/* Consumer details skeleton */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <SkeletonBlock width="58%" height={20} />
            <SkeletonBlock width={76} height={24} borderRadius={999} />
          </View>
          <View style={styles.divider} />
          <View style={styles.cardHeaderRow}>
            <SkeletonBlock width="38%" height={14} />
            <SkeletonBlock width="38%" height={14} />
          </View>
        </View>

        {/* Latest bill & key metrics skeleton */}
        <View style={styles.card}>
          <SkeletonBlock width="42%" height={13} />
          <SkeletonBlock width="52%" height={30} style={{ marginTop: 8 }} />
          <View style={styles.divider} />
          <View style={styles.ledgerRow}>
            <SkeletonBlock width="46%" height={13} />
            <SkeletonBlock width="28%" height={13} />
          </View>
          <View style={styles.ledgerRow}>
            <SkeletonBlock width="42%" height={13} />
            <SkeletonBlock width="32%" height={13} />
          </View>
          <View style={styles.ledgerRow}>
            <SkeletonBlock width="36%" height={13} />
            <SkeletonBlock width="24%" height={13} />
          </View>
        </View>

        {/* Horizontal feature strip skeleton */}
        <View style={styles.stripRow}>
          <View style={styles.stripItem}>
            <SkeletonBlock width="100%" height="100%" borderRadius={16} />
          </View>
          <View style={styles.stripItem}>
            <SkeletonBlock width="100%" height="100%" borderRadius={16} />
          </View>
        </View>

        {/* Billing history chart skeleton */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <SkeletonBlock width="48%" height={18} />
            <SkeletonBlock width={76} height={22} borderRadius={RADIUS.sm} />
          </View>
          <View style={styles.divider} />
          <View style={styles.chartWrap}>
            {[
              0.3, 0.45, 0.25, 0.6, 0.5, 0.4, 0.65, 0.35, 0.55, 0.7, 0.4, 0.5,
            ].map((ratio, i) => (
              <View key={i} style={styles.chartColumn}>
                <View
                  style={[
                    styles.chartBar,
                    {
                      height: 28 + ratio * 90,
                      backgroundColor: colors.skeleton,
                    },
                  ]}
                />
                <SkeletonBlock
                  width={20}
                  height={8}
                  style={{ marginTop: spacing.xs }}
                />
              </View>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default DashboardSkeleton;
