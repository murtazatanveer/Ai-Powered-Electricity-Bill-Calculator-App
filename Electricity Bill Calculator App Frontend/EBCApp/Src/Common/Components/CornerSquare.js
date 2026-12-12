import { View } from "react-native";
import { useTheme } from "../../Theme";

/**
 * NVIDIA signature decorative motif: solid 12x12px (or 16x16px hero)
 * #76B900 corner square with 0px radius anchored to cards and hero blocks.
 */
const CornerSquare = ({
  size = 12,
  position = "top-left", // "top-left" | "top-right" | "bottom-right" | "bottom-left"
  color,
  style,
}) => {
  const { colors } = useTheme();
  const fill = color || colors.primary;

  const positionStyle =
    position === "top-right"
      ? { top: 0, right: 0 }
      : position === "bottom-right"
        ? { bottom: 0, right: 0 }
        : position === "bottom-left"
          ? { bottom: 0, left: 0 }
          : { top: 0, left: 0 };

  return (
    <View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          width: size,
          height: size,
          borderRadius: 0,
          backgroundColor: fill,
          zIndex: 2,
        },
        positionStyle,
        style,
      ]}
    />
  );
};

export default CornerSquare;
