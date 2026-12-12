import { View, Text, Image } from "react-native";
import { useThemedStyles } from "../../Theme";

const LIGHT_LOGO = require("../../../assets/splash-icon.png");
const DARK_LOGO = require("../../../assets/splash-icon-dark.png");

const createStyles = (theme) => {
  const { colors, spacing, fonts } = theme;
  return {
    container: {
      alignItems: "center",
      justifyContent: "center",
    },
    logoWrap: {
      alignItems: "center",
      justifyContent: "center",
      marginBottom: spacing.lg,
    },
    appName: {
      fontFamily: fonts.brand,
      fontWeight: "700",
      fontSize: 32,
      lineHeight: 40,
      color: colors.onDark,
      marginBottom: spacing.xs,
      textAlign: "center",
    },
    appNameLight: {
      color: colors.text,
    },
    subtitle: {
      fontFamily: fonts.brand,
      fontWeight: "700",
      fontSize: 15,
      lineHeight: 20,
      color: colors.primary,
      letterSpacing: 3,
      textAlign: "center",
    },
  };
};

const BrandHeader = ({
  logoSize = 112,
  showSubtitle = true,
  onDark = true,
  style,
}) => {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={[styles.container, style]}>
      <View style={styles.logoWrap}>
        <Image
          source={onDark ? DARK_LOGO : LIGHT_LOGO}
          style={{ width: logoSize, height: logoSize }}
          resizeMode="contain"
        />
      </View>

      <Text style={[styles.appName, !onDark && styles.appNameLight]}>
        Electricity Bill
      </Text>

      {showSubtitle ? (
        <Text style={styles.subtitle}>CALCULATOR</Text>
      ) : null}
    </View>
  );
};

export default BrandHeader;
