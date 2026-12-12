import type { ReactElement, ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { space } from '@fynx/design-tokens';
import { ScreenHeader } from '../components/ScreenHeader';
import { useViewport } from '../hooks/useViewport';
import { useTheme } from '../theme/ThemeProvider';

export interface ScreenProps {
  readonly title: string;
  readonly subtitle?: string;
  /** When provided, the header renders a real Back control that calls it. */
  readonly onBack?: () => void;
  readonly backLabel?: string;
  readonly headerAction?: ReactNode;
  readonly refreshControl?: ReactElement;
  readonly children: ReactNode;
}

/**
 * Every tab renders through this frame so the header owns the title, the content
 * column is capped on large screens and the gutter follows the viewport class.
 */
export function Screen({ title, subtitle, onBack, backLabel, headerAction, refreshControl, children }: ScreenProps) {
  const { colors } = useTheme();
  const { gutter, contentWidth } = useViewport();

  return (
    <View style={[styles.root, { backgroundColor: colors.canvas }]}>
      <ScreenHeader
        title={title}
        subtitle={subtitle}
        {...(onBack === undefined ? {} : { onBack })}
        {...(backLabel === undefined ? {} : { backLabel })}
        {...(headerAction === undefined ? {} : { headerAction })}
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingHorizontal: gutter }]}
        keyboardShouldPersistTaps="handled"
        {...(refreshControl === undefined ? {} : { refreshControl })}
      >
        <View style={[styles.column, { maxWidth: contentWidth }]}>{children}</View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flex: 1 },
  content: { paddingVertical: space.lg },
  column: { width: '100%', alignSelf: 'center', gap: space.lg },
});
