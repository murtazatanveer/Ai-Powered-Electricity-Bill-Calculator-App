import { View, Text, Image } from "react-native";
import { useTheme, useThemedStyles } from "../../Theme";

const APP_LOGO_LIGHT = require("../../../assets/splash-icon.png");
const APP_LOGO_DARK = require("../../../assets/splash-icon-dark.png");

const createStyles = (theme) => {
  const { colors, spacing, fonts } = theme;
  return {
    topBar: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingHorizontal: spacing.lg,
      paddingVertical: 12,
      backgroundColor: colors.canvas,
    },
    logo: {
      width: 44,
      height: 44,
    },
    title: {
      flex: 1,
      fontFamily: fonts.brand,
      fontWeight: "700",
      fontSize: 18,
      lineHeight: 24,
      color: colors.text,
    },
    titleAccent: {
      color: colors.primary,
    },
  };
};

const AppTopBar = () => {
  const { isDark } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.topBar}>
      <Image
        source={isDark ? APP_LOGO_DARK : APP_LOGO_LIGHT}
        style={styles.logo}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />
      <Text
        style={styles.title}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.78}
        maxFontSizeMultiplier={1.25}
      >
        Electricity Bill{" "}
        <Text style={styles.titleAccent}>CALCULATOR</Text>
      </Text>
    </View>
  );
};

export default AppTopBar;
