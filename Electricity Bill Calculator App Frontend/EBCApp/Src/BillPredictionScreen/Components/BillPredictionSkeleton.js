import { View, ScrollView, useWindowDimensions } from "react-native";
import { useTheme, useThemedStyles } from "../../Theme";
import AppTopBar from "../../Common/Components/AppTopBar";
import SkeletonBlock from "../../Common/Components/SkeletonBlock";

const createStyles = (theme) => {
  const { colors, spacing } = theme;
  return {
    scrollContent: {
      paddingBottom: 120,
      backgroundColor: colors.canvas,
    },
    body: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
      marginBottom: spacing.lg,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
  };
};

const BillPredictionSkeleton = () => {
  const { spacing } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();
  const heroHeight = Math.round(windowWidth * (9 / 16));

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <AppTopBar />
      <SkeletonBlock width={windowWidth} height={heroHeight} borderRadius={0} />

      <View style={styles.body}>
        <View style={styles.card}>
          <SkeletonBlock width="35%" height={12} />
          <SkeletonBlock
            width="95%"
            height={16}
            style={{ marginTop: spacing.md }}
          />
          <SkeletonBlock
            width="85%"
            height={16}
            style={{ marginTop: spacing.xs }}
          />
          <SkeletonBlock
            width="65%"
            height={16}
            style={{ marginTop: spacing.xs }}
          />
        </View>

        <View style={styles.card}>
          <SkeletonBlock width="80%" height={16} />
        </View>

        <View style={styles.card}>
          <SkeletonBlock width="50%" height={18} />
          <View style={{ marginTop: spacing.md, gap: spacing.md }}>
            {[1, 2, 3].map((i) => (
              <View key={i} style={styles.row}>
                <View style={{ flex: 1, gap: 6 }}>
                  <SkeletonBlock width="55%" height={12} />
                  <SkeletonBlock width="70%" height={10} />
                </View>
                <SkeletonBlock width={64} height={14} />
              </View>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default BillPredictionSkeleton;
