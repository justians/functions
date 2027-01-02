import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { StyleSheet, View, type ViewProps } from 'react-native';

const hasGlass = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

/**
 * Apple's Liquid Glass on iOS 26 and later, and a white card everywhere else. Wrap it around a
 * control, and dim the control rather than the glass: iOS stops drawing glass that is see-through.
 */
export function Glass({ style, ...props }: ViewProps) {
  return hasGlass ? (
    <GlassView isInteractive colorScheme="light" style={[styles.glass, style]} {...props} />
  ) : (
    <View style={[styles.glass, styles.card, style]} {...props} />
  );
}

const styles = StyleSheet.create({
  glass: {
    borderCurve: 'continuous',
  },
  card: {
    backgroundColor: '#ffffff',
    boxShadow: '0 0 1px rgba(0, 0, 0, 0.3), 0 4px 16px rgba(0, 0, 0, 0.08)',
  },
});
