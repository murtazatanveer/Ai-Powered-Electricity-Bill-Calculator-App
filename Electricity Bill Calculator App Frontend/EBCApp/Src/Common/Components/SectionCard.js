import { View, Text } from "react-native";
import { useThemedStyles } from "../../Theme";
import CornerSquare from "./CornerSquare";

const createStyles = (theme) => {
  const { colors, spacing, radius, typography } = theme;
  return {
    card: {
      position: "relative",
      backgroundColor: colors.surface,
      borderRadius: radius.sm,
      padding: spacing.lg,
      marginBottom: spacing.lg,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: spacing.md,
      paddingBottom: spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    title: {
      ...typography.cardTitle,
      color: colors.text,
      flex: 1,
    },
    accessoryWrap: {
      flexDirection: "row",
      alignItems: "center",
      marginLeft: spacing.sm,
    },
    body: {},
  };
};

const SectionCard = ({
  title,
  rightAccessory,
  showCornerSquare = true,
  children,
  style,
}) => {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={[styles.card, style]}>
      {showCornerSquare ? <CornerSquare size={12} position="top-left" /> : null}
      {title ? (
        <View style={styles.headerRow}>
          <Text style={styles.title}>{title}</Text>
          {rightAccessory ? (
            <View style={styles.accessoryWrap}>{rightAccessory}</View>
          ) : null}
        </View>
      ) : null}
      <View style={styles.body}>{children}</View>
    </View>
  );
};

export default SectionCard;
