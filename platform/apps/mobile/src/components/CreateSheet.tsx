import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  maxFontSizeMultiplier,
  radius,
  space,
  typography,
} from '@fynx/design-tokens';
import { CreateScreen } from '../screens/CreateScreen';
import { useTheme } from '../theme/ThemeProvider';

export interface CreateSheetProps {
  readonly onClose: () => void;
}

/**
 * Shared Create overlay for the native transparent-modal route and preview
 * host. The sheet is deliberately not a tab stack: dismissing it restores the
 * exact underlying tab and its retained navigation history.
 */
export function CreateSheet({ onClose }: CreateSheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View accessibilityViewIsModal style={styles.overlay}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dismiss Create sheet"
        onPress={onClose}
        style={styles.backdrop}
      />
      <View
        style={[
          styles.sheet,
          {
            backgroundColor: colors.mirrorStart,
            borderColor: colors.hairline,
            paddingBottom: Math.max(insets.bottom, space.md),
          },
        ]}
      >
        <View style={[styles.handle, { backgroundColor: colors.textSecondary }]} />
        <View style={styles.closeRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close Create sheet"
            onPress={onClose}
            style={[styles.closeButton, { borderColor: colors.hairline }]}
          >
            <Text
              maxFontSizeMultiplier={maxFontSizeMultiplier}
              style={[styles.closeText, { color: colors.textSecondary }]}
            >
              Close
            </Text>
          </Pressable>
        </View>
        <CreateScreen />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'flex-end',
    zIndex: 1000,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(12, 16, 24, 0.28)',
  },
  sheet: {
    width: '100%',
    height: '82%',
    minHeight: '58%',
    maxHeight: '90%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    paddingTop: space.sm,
    paddingBottom: space.md,
    overflow: 'hidden',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    alignSelf: 'center',
    marginBottom: space.xs,
  },
  closeRow: {
    alignItems: 'flex-end',
    paddingHorizontal: space.lg,
    marginBottom: space.xs,
  },
  closeButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: space.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.sm,
  },
  closeText: {
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
    fontWeight: '600',
  },
});
