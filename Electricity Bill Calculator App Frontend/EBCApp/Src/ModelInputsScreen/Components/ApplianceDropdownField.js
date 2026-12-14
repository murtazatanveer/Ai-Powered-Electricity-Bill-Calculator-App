import { useState } from "react";
import { View, Text, Image, Pressable, FlatList } from "react-native";
import { useThemedStyles } from "../../Theme";
import BottomSheetModal from "../../Common/Components/BottomSheetModal";

const createStyles = (theme) => {
  const { colors, spacing, typography } = theme;
  return {
    fieldGroup: {
      marginBottom: spacing.md,
    },
    trigger: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: colors.surfaceSoft,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      paddingVertical: spacing.sm + 2,
      paddingHorizontal: spacing.md,
      minHeight: 62,
      gap: spacing.md,
    },
    triggerSelected: {
      borderColor: colors.primary,
      backgroundColor: colors.surface,
    },
    triggerPressed: {
      opacity: 0.85,
    },
    itemImage: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: colors.surface,
    },
    textCol: {
      flex: 1,
      minWidth: 0,
    },
    fieldLabel: {
      ...typography.captionMd,
      color: colors.text,
    },
    valueText: {
      ...typography.bodyMd,
      color: colors.text,
      marginTop: 2,
    },
    placeholderText: {
      ...typography.bodySm,
      color: colors.textSubtle,
      marginTop: 2,
    },
    triggerAction: {
      ...typography.captionSm,
      color: colors.primary,
    },
    list: {
      paddingBottom: spacing.md,
      gap: spacing.sm,
    },
    optionItem: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.md,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceSoft,
    },
    optionItemSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    optionText: {
      flex: 1,
      ...typography.bodyMd,
      color: colors.text,
    },
    optionTextSelected: {
      ...typography.bodyStrong,
      color: colors.onPrimary,
    },
  };
};

const ApplianceDropdownField = ({ field, selectedOption, onSelect }) => {
  const styles = useThemedStyles(createStyles);
  const [isOpen, setIsOpen] = useState(false);

  const handleChoose = (option) => {
    setIsOpen(false);
    setTimeout(() => onSelect?.(field.key, option), 50);
  };

  return (
    <View style={styles.fieldGroup}>
      <Pressable
        onPress={() => setIsOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`Select ${field.label}`}
        style={({ pressed }) => [
          styles.trigger,
          selectedOption && styles.triggerSelected,
          pressed && styles.triggerPressed,
        ]}
      >
        <Image
          source={field.image}
          style={styles.itemImage}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />

        <View style={styles.textCol}>
          <Text
            style={styles.fieldLabel}
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
          >
            {field.label}
          </Text>
          <Text
            style={selectedOption ? styles.valueText : styles.placeholderText}
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
          >
            {selectedOption ? selectedOption.label : field.placeholder}
          </Text>
        </View>

        <Text style={styles.triggerAction} maxFontSizeMultiplier={1.25}>
          {selectedOption ? "Change" : "Select"}
        </Text>
      </Pressable>

      <BottomSheetModal
        visible={isOpen}
        onClose={() => setIsOpen(false)}
        title={field.label}
        subtitle={field.sheetSubtitle}
      >
        <FlatList
          data={field.options}
          keyExtractor={(item) => item.id}
          style={{ flexGrow: 0 }}
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const isSelected = selectedOption?.id === item.id;
            return (
              <Pressable
                style={[
                  styles.optionItem,
                  isSelected && styles.optionItemSelected,
                ]}
                onPress={() => handleChoose(item)}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
              >
                <Text
                  style={[
                    styles.optionText,
                    isSelected && styles.optionTextSelected,
                  ]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.3}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          }}
        />
      </BottomSheetModal>
    </View>
  );
};

export default ApplianceDropdownField;
