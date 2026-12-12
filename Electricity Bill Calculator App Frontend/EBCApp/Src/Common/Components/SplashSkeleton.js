import { View } from "react-native";
import { useTheme, useThemedStyles, RADIUS } from "../../Theme";
import SkeletonBlock from "./SkeletonBlock";

const createStyles = (theme) => {
  const { colors, spacing } = theme;
  return {
    container: {
      flex: 1,
      backgroundColor: colors.canvas,
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
    },
    centerContent: {
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.xl,
    },
  };
};

const SplashSkeleton = () => {
  const { spacing } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <View style={styles.centerContent}>
        <SkeletonBlock width={250} height={250} borderRadius={RADIUS.sm} />
        <SkeletonBlock
          width={200}
          height={28}
          borderRadius={RADIUS.sm}
          style={{ marginTop: spacing.lg }}
        />
        <SkeletonBlock
          width={140}
          height={12}
          borderRadius={RADIUS.sm}
          style={{ marginTop: spacing.sm }}
        />
      </View>
    </View>
  );
};

export default SplashSkeleton;
