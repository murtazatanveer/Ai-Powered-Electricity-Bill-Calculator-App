import { View, ScrollView } from "react-native";
import { useTheme, useThemedStyles, RADIUS } from "../../Theme";
import SkeletonBlock from "../../Common/Components/SkeletonBlock";

const createStyles = (theme) => {
  const { colors, spacing, radius } = theme;
  return {
    scrollContent: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      paddingBottom: spacing.xxl,
      backgroundColor: colors.canvas,
    },
    headerBar: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      marginBottom: spacing.lg,
    },
    heroCard: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
      marginBottom: spacing.lg,
    },
    heroTop: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    tagRow: {
      flexDirection: "row",
      gap: spacing.sm,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: spacing.md,
    },
    sectionCard: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: spacing.lg,
      marginBottom: spacing.lg,
      borderWidth: 1,
      borderColor: colors.border,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
  };
};

const SingleReadingSkeleton = () => {
  const { spacing } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerBar}>
        <SkeletonBlock width={44} height={44} borderRadius={12} />
        <View style={{ flex: 1 }}>
          <SkeletonBlock width="55%" height={18} />
          <SkeletonBlock
            width="70%"
            height={12}
            style={{ marginTop: spacing.xs }}
          />
        </View>
      </View>

      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <SkeletonBlock width="30%" height={12} />
          <SkeletonBlock width={86} height={22} borderRadius={999} />
        </View>
        <SkeletonBlock
          width="55%"
          height={38}
          style={{ marginVertical: spacing.md }}
        />
        <View style={styles.tagRow}>
          <SkeletonBlock width={96} height={26} borderRadius={10} />
          <SkeletonBlock width={116} height={26} borderRadius={10} />
        </View>
        <View style={styles.divider} />
        <SkeletonBlock width="50%" height={16} />
      </View>

      <View style={styles.sectionCard}>
        <SkeletonBlock width="45%" height={18} />
        <View style={{ marginTop: spacing.md, gap: spacing.md }}>
          {[1, 2, 3, 4].map((i) => (
            <View key={i} style={styles.row}>
              <View style={{ flex: 1, gap: 6 }}>
                <SkeletonBlock width="60%" height={12} />
                <SkeletonBlock width="80%" height={10} />
              </View>
              <SkeletonBlock width={60} height={14} />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.sectionCard}>
        <SkeletonBlock width="40%" height={18} />
        <View style={{ marginTop: spacing.md, gap: spacing.md }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <View key={i} style={styles.row}>
              <SkeletonBlock width="50%" height={12} />
              <SkeletonBlock width={70} height={12} />
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

export default SingleReadingSkeleton;
