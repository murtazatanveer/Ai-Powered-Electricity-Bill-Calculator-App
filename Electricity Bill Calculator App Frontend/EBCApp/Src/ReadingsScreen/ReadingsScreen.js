import { useCallback } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  FlatList,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useTheme, useThemedStyles } from "../Theme";
import AppTopBar from "../Common/Components/AppTopBar";
import ConfirmDialog from "../Common/Components/ConfirmDialog";
import UnitsLiquidCard from "./Components/UnitsLiquidCard";
import ReadingsSkeleton from "./Components/ReadingsSkeleton";
import ReadingCard from "./Components/ReadingCard";
import { formatReadingDate, formatCurrency } from "./Utils/formatMonthYear";
import useReadingsScreen from "./Hooks/useReadingsScreen";

const NOT_FOUND_LIGHT = require("../SmartRecommendationScreen/assets/NotFound.png");
const NOT_FOUND_DARK = require("../SmartRecommendationScreen/assets/NotFound-dark.png");

const createStyles = (theme) => {
  const { colors, spacing, typography } = theme;
  return {
    safe: {
      flex: 1,
      backgroundColor: colors.canvas,
    },
    list: {
      flex: 1,
    },
    listContent: {
      flexGrow: 1,
      paddingBottom: 116,
    },
    headerInner: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.xs,
    },
    actionRow: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: spacing.md,
      marginBottom: spacing.md,
    },
    addButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.xs,
      minHeight: 40,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.xs,
      borderRadius: 999,
      backgroundColor: "transparent",
      borderWidth: 1.5,
      borderColor: colors.primary,
      justifyContent: "center",
    },
    addButtonPressed: {
      opacity: 0.75,
    },
    addButtonText: {
      ...typography.buttonSm,
      color: colors.primary,
    },
    listItemWrap: {
      paddingHorizontal: spacing.lg,
    },
    footerLoader: {
      paddingVertical: spacing.md,
      alignItems: "center",
      justifyContent: "center",
    },
    emptyWrap: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.xxl,
      paddingBottom: spacing.xxl,
    },
    emptyImage: {
      width: 220,
      height: 180,
      marginBottom: spacing.lg,
    },
    emptyTitle: {
      ...typography.headingXl,
      fontSize: 22,
      lineHeight: 28,
      color: colors.text,
      textAlign: "center",
      marginBottom: spacing.xs,
    },
    emptyMessage: {
      ...typography.bodySm,
      color: colors.textMuted,
      textAlign: "center",
      maxWidth: 300,
    },
    deleteDetails: {
      backgroundColor: colors.surfaceSoft,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: spacing.sm + 2,
      paddingHorizontal: spacing.md,
      gap: spacing.xs + 2,
    },
    deleteDetailRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.sm,
    },
    deleteDetailLabel: {
      ...typography.bodySm,
      color: colors.textMuted,
    },
    deleteDetailValue: {
      ...typography.bodyStrong,
      fontSize: 14,
      color: colors.text,
      fontVariant: ["tabular-nums"],
    },
  };
};

const ReadingsScreen = ({ navigation }) => {
  const { theme, colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);

  const {
    readings,
    isLoadingReadings,
    isLoadingMore,
    liquidTrigger,
    pendingDelete,
    isDeleting,
    latestReadingDocId,
    thisMonthUnits,
    latestMonthLabel,
    fetchNextPage,
    handleScroll,
    handleReadingPress,
    handleAddReading,
    handleDeletePress,
    handleCancelDelete,
    handleConfirmDelete,
  } = useReadingsScreen({ navigation });

  const keyExtractor = useCallback(
    (item, index) => item.docId || `${item.createdAt}-${index}`,
    [],
  );

  const renderItem = useCallback(
    ({ item, index }) => {
      const isLast = index === readings.length - 1;
      const isLatestReading =
        Boolean(latestReadingDocId) && item.docId === latestReadingDocId;
      return (
        <View style={styles.listItemWrap}>
          <ReadingCard
            reading={item}
            onPress={handleReadingPress}
            onDelete={handleDeletePress}
            isLast={isLast}
            canDelete={isLatestReading}
          />
        </View>
      );
    },
    [
      readings.length,
      latestReadingDocId,
      styles.listItemWrap,
      handleReadingPress,
      handleDeletePress,
    ],
  );

  if (isLoadingReadings) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <StatusBar
          barStyle={theme.bodyStatusBarStyle}
          backgroundColor={colors.canvas}
        />
        <AppTopBar />
        <ReadingsSkeleton />
      </SafeAreaView>
    );
  }

  const listHeader = (
    <View>
      <AppTopBar />
      <View style={styles.headerInner}>
        <UnitsLiquidCard
          units={thisMonthUnits}
          monthLabel={latestMonthLabel}
          animationKey={liquidTrigger}
        />

        <View style={styles.actionRow}>
          <Pressable
            onPress={handleAddReading}
            accessibilityRole="button"
            accessibilityLabel="Add reading"
            style={({ pressed }) => [
              styles.addButton,
              pressed && styles.addButtonPressed,
            ]}
          >
            <Ionicons name="add" size={18} color={colors.primary} />
            <Text style={styles.addButtonText} maxFontSizeMultiplier={1.25}>
              Add Reading
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <StatusBar
        barStyle={theme.bodyStatusBarStyle}
        backgroundColor={colors.canvas}
      />

      {readings.length === 0 ? (
        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {listHeader}
          <View style={styles.emptyWrap}>
            <Image
              source={isDark ? NOT_FOUND_DARK : NOT_FOUND_LIGHT}
              style={styles.emptyImage}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
            />
            <Text style={styles.emptyTitle} maxFontSizeMultiplier={1.3}>
              No readings found
            </Text>
            <Text style={styles.emptyMessage} maxFontSizeMultiplier={1.35}>
              Your meter readings will appear here once you add one.
            </Text>
          </View>
        </ScrollView>
      ) : (
        <FlatList
          style={styles.list}
          data={readings}
          keyExtractor={keyExtractor}
          ListHeaderComponent={listHeader}
          ListFooterComponent={
            isLoadingMore ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator color={colors.primary} />
              </View>
            ) : null
          }
          onEndReached={fetchNextPage}
          onEndReachedThreshold={0.4}
          onScroll={handleScroll}
          scrollEventThrottle={100}
          onScrollEndDrag={handleScroll}
          onMomentumScrollEnd={handleScroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={renderItem}
        />
      )}

      <ConfirmDialog
        visible={!!pendingDelete}
        title="Delete this reading?"
        message="This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        confirmColor={colors.error}
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      >
        {pendingDelete ? (
          <View style={styles.deleteDetails}>
            <View style={styles.deleteDetailRow}>
              <Text style={styles.deleteDetailLabel}>Date</Text>
              <Text style={styles.deleteDetailValue}>
                {formatReadingDate(pendingDelete.createdAt)}
              </Text>
            </View>

            <View style={styles.deleteDetailRow}>
              <Text style={styles.deleteDetailLabel}>Units</Text>
              <Text style={styles.deleteDetailValue}>
                {pendingDelete.consumedUnits} kWh
              </Text>
            </View>

            <View style={styles.deleteDetailRow}>
              <Text style={styles.deleteDetailLabel}>Bill</Text>
              <Text style={styles.deleteDetailValue}>
                {formatCurrency(pendingDelete.totalBill)}
              </Text>
            </View>
          </View>
        ) : null}
      </ConfirmDialog>
    </SafeAreaView>
  );
};

export default ReadingsScreen;
