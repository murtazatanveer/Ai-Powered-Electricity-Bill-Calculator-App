import { View, Text } from "react-native";

import { useThemedStyles } from "../../Theme";

const createStyles = (theme) => {
  const { colors, spacing, typography } = theme;
  return {
    card: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.xl,
    },
    title: {
      ...typography.headingMd,
      color: colors.text,
      textAlign: "center",
    },
    notice: {
      ...typography.bodySm,
      color: colors.textMuted,
      textAlign: "center",
      marginTop: spacing.xs,
    },
  };
};

const MissingReadingsCard = ({ notice = "" }) => {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.card}>
      <Text style={styles.title} maxFontSizeMultiplier={1.3}>
        Missing Monthly Readings
      </Text>
      {notice ? (
        <Text style={styles.notice} maxFontSizeMultiplier={1.35}>
          {notice}
        </Text>
      ) : null}
    </View>
  );
};

export default MissingReadingsCard;
