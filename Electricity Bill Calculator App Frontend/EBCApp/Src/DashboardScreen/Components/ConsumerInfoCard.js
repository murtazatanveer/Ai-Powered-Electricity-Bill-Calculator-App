import { View, Text } from "react-native";
import { useTheme, useThemedStyles } from "../../Theme";
import { getConsumerDisplayName } from "../Utils/shortenConsumerName";

const getStatusStyle = (status, isDark, colors) => {
  if (status === "Protected") {
    return {
      bg: isDark ? "#132406" : "#F1F9E4",
      border: isDark ? "#3F6B00" : "#C5E489",
      text: isDark ? colors.primary : "#2E6300",
    };
  }
  if (status === "Lifeline") {
    return {
      bg: isDark ? "#0F1D33" : "#EFF6FF",
      border: isDark ? "#254E85" : "#BFDBFE",
      text: isDark ? "#7DB4FF" : "#1D4ED8",
    };
  }
  return {
    bg: isDark ? "#2A1B0A" : "#FFF7ED",
    border: isDark ? "#7C450D" : "#FED7AA",
    text: isDark ? colors.warningBright : "#B45309",
  };
};

const createStyles = (theme) => {
  const { colors, isDark, spacing, typography, fonts } = theme;
  return {
    card: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: isDark ? "#2A2A2A" : "#E5E7EB",
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.lg,
    },
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.md,
    },
    consumerName: {
      flex: 1,
      minWidth: 0,
      ...typography.headingMd,
      fontSize: 19,
      lineHeight: 25,
      color: colors.text,
    },
    statusPill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      borderWidth: 1,
    },
    statusText: {
      fontFamily: fonts.bold,
      fontSize: 12,
      lineHeight: 16,
    },
    divider: {
      height: 1,
      backgroundColor: isDark ? "#262626" : "#EFEFEF",
      marginVertical: spacing.md,
    },
    metaRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.lg,
    },
    metaItem: {
      flex: 1,
      minWidth: 0,
    },
    metaLabel: {
      ...typography.captionSm,
      fontSize: 12,
      lineHeight: 16,
      color: colors.textMuted,
      marginBottom: 2,
    },
    metaValue: {
      ...typography.bodyStrong,
      fontSize: 14,
      lineHeight: 20,
      color: colors.text,
    },
  };
};

const ConsumerInfoCard = ({ data }) => {
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const statusTone = getStatusStyle(data.status, isDark, colors);
  const displayName = getConsumerDisplayName(data.consumerName);

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text
          style={styles.consumerName}
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
        >
          {displayName}
        </Text>

        {data.status ? (
          <View
            accessibilityLabel={`Current status: ${data.status}`}
            style={[
              styles.statusPill,
              {
                backgroundColor: statusTone.bg,
                borderColor: statusTone.border,
              },
            ]}
          >
            <Text
              style={[styles.statusText, { color: statusTone.text }]}
              maxFontSizeMultiplier={1.25}
            >
              {data.status}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.divider} />

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel} maxFontSizeMultiplier={1.3}>
            DISCO
          </Text>
          <Text
            style={styles.metaValue}
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
          >
            {data.disco || "-"}
          </Text>
        </View>

        <View style={styles.metaItem}>
          <Text style={styles.metaLabel} maxFontSizeMultiplier={1.3}>
            Meter Phase
          </Text>
          <Text
            style={styles.metaValue}
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
          >
            {data.meterPhase || "-"}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default ConsumerInfoCard;
