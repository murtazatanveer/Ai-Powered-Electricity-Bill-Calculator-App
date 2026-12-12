import { memo } from "react";
import { View } from "react-native";
import { useThemedStyles } from "../../Theme";

const createStyles = (theme) => ({
  trackRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    width: "100%",
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: theme.radius.sm,
  },
  segmentFilled: {
    backgroundColor: theme.colors.primary,
  },
  segmentEmpty: {
    backgroundColor: theme.colors.border,
  },
});

const SegmentedProgressBar = memo(({ total, activeIndex }) => {
  const styles = useThemedStyles(createStyles);

  return (
    <View
      style={styles.trackRow}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${activeIndex + 1} of ${total}`}
      accessibilityValue={{ min: 1, max: total, now: activeIndex + 1 }}
    >
      {Array.from({ length: total }, (_, idx) => {
        const isFilled = idx <= activeIndex;
        return (
          <View
            key={idx}
            style={[
              styles.segment,
              isFilled ? styles.segmentFilled : styles.segmentEmpty,
            ]}
          />
        );
      })}
    </View>
  );
});

export default SegmentedProgressBar;
