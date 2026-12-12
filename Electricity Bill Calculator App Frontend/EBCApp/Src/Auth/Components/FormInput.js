import { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useTheme, useThemedStyles } from "../../Theme";

const createStyles = (theme) => {
  const { colors, isDark, spacing, radius, typography, fonts } = theme;
  return {
    fieldGroup: {
      marginBottom: spacing.lg,
    },
    fieldGroupAuth: {
      marginBottom: spacing.md + 2,
    },
    fieldLabel: {
      ...typography.captionMd,
      color: colors.text,
      marginBottom: spacing.xs,
    },
    fieldLabelAuth: {
      fontFamily: fonts.bold,
      fontSize: 13,
      lineHeight: 18,
      color: colors.text,
      marginBottom: 6,
    },
    inputWrapper: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.sm,
      paddingHorizontal: spacing.md,
      minHeight: 46,
    },
    inputWrapperAuth: {
      backgroundColor: isDark ? "#121212" : "#F5F6F8",
      borderWidth: 1,
      borderColor: isDark ? "#2F2F2F" : "#E5E7EB",
      borderRadius: 14,
      paddingHorizontal: 14,
      minHeight: 50,
    },
    inputWrapperFocused: {
      borderWidth: 2,
      borderColor: colors.borderFocused,
    },
    inputWrapperFocusedAuth: {
      borderWidth: 1.5,
      borderColor: colors.primary,
      backgroundColor: isDark ? "#161616" : colors.white,
    },
    inputWrapperError: {
      borderWidth: 2,
      borderColor: colors.borderError,
    },
    inputWrapperErrorAuth: {
      borderWidth: 1.5,
      borderColor: colors.borderError,
      backgroundColor: isDark ? "#1F1214" : "#FFF9F9",
    },
    inputIcon: {
      marginRight: spacing.sm,
    },
    input: {
      flex: 1,
      ...typography.bodyMd,
      color: colors.text,
      paddingVertical: 10,
    },
    inputAuth: {
      fontSize: 15,
      lineHeight: 22,
      paddingVertical: 12,
    },
    eyeButton: {
      padding: spacing.xs,
      marginLeft: spacing.xs,
    },
    errorText: {
      ...typography.captionSm,
      color: colors.error,
      marginTop: spacing.xs,
    },
    errorTextAuth: {
      fontFamily: fonts.regular,
      fontSize: 12,
      lineHeight: 17,
      color: isDark ? "#FCA5A5" : "#C81E1E",
      marginTop: 5,
      paddingHorizontal: 2,
    },
    strengthWrap: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: spacing.sm,
      gap: spacing.sm,
    },
    strengthBars: {
      flexDirection: "row",
      flex: 1,
      gap: spacing.xs,
    },
    strengthBar: {
      flex: 1,
      height: 4,
      borderRadius: radius.xs,
    },
    strengthBarAuth: {
      borderRadius: 999,
    },
    strengthLabel: {
      ...typography.captionXs,
      minWidth: 52,
      textAlign: "right",
    },
  };
};

const FormInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  iconName,
  error,
  isPassword = false,
  keyboardType = "default",
  autoCapitalize = "none",
  autoCorrect = false,
  editable = true,
  strength = null, // { level, label, color } or null
  variant = "default", // "default" | "auth"
  inputRef,
  returnKeyType,
  onSubmitEditing,
  textContentType,
  autoComplete,
}) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [isFocused, setIsFocused] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const isAuth = variant === "auth";

  const borderStyle = error
    ? isAuth
      ? styles.inputWrapperErrorAuth
      : styles.inputWrapperError
    : isFocused
      ? isAuth
        ? styles.inputWrapperFocusedAuth
        : styles.inputWrapperFocused
      : null;

  const iconColor = error
    ? colors.error
    : isFocused
      ? colors.primary
      : colors.textSubtle;

  return (
    <View style={[styles.fieldGroup, isAuth && styles.fieldGroupAuth]}>
      {label ? (
        <Text
          style={isAuth ? styles.fieldLabelAuth : styles.fieldLabel}
          maxFontSizeMultiplier={1.35}
        >
          {label}
        </Text>
      ) : null}

      <View
        style={[
          styles.inputWrapper,
          isAuth && styles.inputWrapperAuth,
          borderStyle,
        ]}
      >
        {iconName ? (
          <Ionicons
            name={iconName}
            size={18}
            color={iconColor}
            style={styles.inputIcon}
          />
        ) : null}

        <TextInput
          ref={inputRef}
          style={[styles.input, isAuth && styles.inputAuth]}
          placeholder={placeholder}
          placeholderTextColor={colors.textSubtle}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          editable={editable}
          secureTextEntry={isPassword && !isVisible}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          textContentType={textContentType}
          autoComplete={autoComplete}
        />

        {isPassword ? (
          <Pressable
            onPress={() => setIsVisible((v) => !v)}
            style={styles.eyeButton}
            accessibilityRole="button"
            accessibilityLabel={isVisible ? "Hide password" : "Show password"}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name={isVisible ? "eye-outline" : "eye-off-outline"}
              size={18}
              color={colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>

      {strength ? (
        <View style={styles.strengthWrap}>
          <View style={styles.strengthBars}>
            {[1, 2, 3, 4].map((i) => (
              <View
                key={i}
                style={[
                  styles.strengthBar,
                  isAuth && styles.strengthBarAuth,
                  {
                    backgroundColor:
                      i <= strength.level ? strength.color : colors.border,
                  },
                ]}
              />
            ))}
          </View>
          <Text
            style={[styles.strengthLabel, { color: strength.color }]}
            maxFontSizeMultiplier={1.3}
          >
            {strength.label}
          </Text>
        </View>
      ) : null}

      {error ? (
        <Text
          style={isAuth ? styles.errorTextAuth : styles.errorText}
          accessibilityLiveRegion="polite"
          maxFontSizeMultiplier={1.35}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
};

export default FormInput;
