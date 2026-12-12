import { View, Text } from "react-native";
import { useThemedStyles } from "../../Theme";

const parseHeadline = (headline = "") => {
  const numberMatch = headline.match(/~?(\d[\d,]*)\s*(units)?/i);
  const percentMatch = headline.match(
    /(\d+(?:\.\d+)?)\s*%\s*(above|below|higher|lower)/i,
  );

  if (!numberMatch) {
    return { leadIn: "", keyNumber: "", comparison: headline, tilt: null };
  }

  const rawNumber = numberMatch[1];

  const leadIn = headline
    .slice(0, numberMatch.index)
    .replace(/you'?ll consume\s*$/i, "")
    .replace(/,\s*$/, "")
    .trim();

  const afterNumber = headline.slice(numberMatch.index + numberMatch[0].length);
  const comparison = afterNumber
    .replace(/^[,\s]*that'?s\s*/i, "")
    .replace(/^[,\s]+/, "")
    .replace(/^units\s+/i, "")
    .trim();

  return {
    leadIn: leadIn || "At your current pace",
    keyNumber: rawNumber,
    comparison: comparison || "",
    tilt: percentMatch ? percentMatch[2].toLowerCase() : null,
  };
};

const createStyles = (theme) => {
  const { colors, spacing, radius, typography } = theme;
  return {
    wrap: {
      marginBottom: spacing.md,
    },
    plain: {
      ...typography.cardTitle,
      color: colors.text,
      marginBottom: spacing.sm,
    },
    leadIn: {
      ...typography.captionMd,
      color: colors.textMuted,
      marginBottom: spacing.xs,
    },
    keyNumber: {
      ...typography.displayXl,
      color: colors.primary,
      fontVariant: ["tabular-nums"],
    },
    keyNumberUnit: {
      ...typography.headingSm,
      color: colors.text,
    },
    comparisonWrap: {
      alignSelf: "flex-start",
      marginTop: spacing.sm,
      paddingHorizontal: spacing.sm + 2,
      paddingVertical: 5,
      borderRadius: radius.sm,
      borderWidth: 1,
    },
    comparisonWrapGood: {
      backgroundColor: colors.successSurface,
      borderColor: colors.successBorder,
    },
    comparisonWrapBad: {
      backgroundColor: colors.errorSurface,
      borderColor: colors.errorBorder,
    },
    comparison: {
      ...typography.bodySm,
      fontFamily: theme.fonts.bold,
    },
    comparisonGood: {
      color: colors.success,
    },
    comparisonBad: {
      color: colors.error,
    },
  };
};

const RecommendationHeadline = ({ headline }) => {
  const styles = useThemedStyles(createStyles);
  const parsed = parseHeadline(headline);

  if (!parsed.keyNumber) {
    return <Text style={styles.plain}>{headline}</Text>;
  }

  const isBad = parsed.tilt === "above" || parsed.tilt === "higher";

  return (
    <View style={styles.wrap}>
      {parsed.leadIn ? (
        <Text style={styles.leadIn}>{parsed.leadIn}</Text>
      ) : null}

      <Text style={styles.keyNumber}>
        {parsed.keyNumber}
        <Text style={styles.keyNumberUnit}> units</Text>
      </Text>

      {parsed.comparison ? (
        <View
          style={[
            styles.comparisonWrap,
            isBad ? styles.comparisonWrapBad : styles.comparisonWrapGood,
          ]}
        >
          <Text
            style={[
              styles.comparison,
              isBad ? styles.comparisonBad : styles.comparisonGood,
            ]}
          >
            {parsed.comparison}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

export default RecommendationHeadline;
