import { memo } from "react";
import { View, Text, Image } from "react-native";
import { useTheme, useThemedStyles } from "../../Theme";

const createStyles = (theme) => {
  const { colors, spacing, typography } = theme;
  return {
    slideOuter: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.xl,
    },
    slideInner: {
      width: "100%",
      maxWidth: 420,
      alignItems: "center",
      justifyContent: "center",
    },
    imageWrap: {
      width: "100%",
      aspectRatio: 1,
      maxHeight: 320,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: spacing.xl,
    },
    image: {
      width: "100%",
      height: "100%",
    },
    textBlock: {
      width: "100%",
      alignItems: "center",
      paddingHorizontal: spacing.xs,
    },
    title: {
      ...typography.headingXl,
      color: colors.text,
      textAlign: "center",
      marginBottom: spacing.sm,
    },
    description: {
      ...typography.bodyMd,
      color: colors.textMuted,
      textAlign: "center",
    },
  };
};

const OnboardingSlide = memo(({ slide, width }) => {
  const { isDark } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={[styles.slideOuter, { width }]}>
      <View style={styles.slideInner}>
        <View style={styles.imageWrap}>
          <Image
            source={isDark ? slide.darkImage : slide.image}
            style={styles.image}
            resizeMode="contain"
            accessibilityLabel={slide.title}
          />
        </View>

        <View style={styles.textBlock}>
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.description}>{slide.description}</Text>
        </View>
      </View>
    </View>
  );
});

export default OnboardingSlide;
